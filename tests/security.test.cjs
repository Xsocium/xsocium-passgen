const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const source=fs.readFileSync(require('node:path').join(__dirname,'../js/password.js'),'utf8');
function load(crypto){
  const sandbox={crypto};vm.runInNewContext(source,sandbox);
  return sandbox.XsociumPassword;
}
function sequence(values){
  let reads=0;
  return {get reads(){return reads},getRandomValues(a){assert.ok(reads<values.length,'unexpected draw');a[0]=values[reads++];return a}};
}
test('rejects uint32 tail rather than reducing it modulo the alphabet size',()=>{
  const rng=sequence([0xffffffff,...Array(16).fill(0)]);
  assert.equal(load(rng).generatePassword('Weak',16),'A'.repeat(16));
  assert.equal(rng.reads,17);
});
test('rejects whole candidate missing mandatory classes',()=>{
  const rng=sequence([...Array(16).fill(0),0,26,52,62,...Array(12).fill(1)]);
  const value=load(rng).generatePassword('Strong',16);
  assert.equal(value,'Aa0!'+'B'.repeat(12));
  assert.equal(rng.reads,32);
});
test('missing crypto fails closed',()=>{
  assert.throws(()=>load(undefined).generatePassword('Strong',16),/Secure random/);
});
test('broken random source cannot hang in either rejection loop',()=>{
  assert.throws(()=>load({getRandomValues(a){a[0]=0xffffffff;return a}}).generatePassword('Weak',16),/sampling failed/);
  assert.throws(()=>load({getRandomValues(a){a[0]=0;return a}}).generatePassword('Strong',16),/could not satisfy/);
});
test('rejects below policy minimum and above maximum',()=>{
  const p=load(undefined);
  for(const n of [6,15,65,NaN,16.5])assert.throws(()=>p.generatePassword('Strong',n),/16 to 64/);
});
