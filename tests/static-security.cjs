const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');
const root=path.resolve(__dirname,'..');
function blobHash(file){
  const data=fs.readFileSync(path.join(root,file));
  return crypto.createHash('sha1').update('blob '+data.length+'\0').update(data).digest('hex');
}
assert.equal(blobHash('vendor/qrcode.js'),'f7a45ac45218fcf3dd456704080244e0973735c3');
assert.equal(blobHash('vendor/QR-LICENSE.txt'),'871480854fa17f183a934be8e380a9ae83e5478d');
const headers=fs.readFileSync(path.join(root,'dist/_headers'),'utf8');
for(const directive of ["default-src 'none'","connect-src 'none'","script-src 'self'","frame-ancestors 'none'","form-action 'none'","base-uri 'none'"])assert.ok(headers.includes(directive),directive);
assert.ok(!headers.includes('unsafe-inline')&&!headers.includes('unsafe-eval'));
const html=fs.readFileSync(path.join(root,'dist/index.html'),'utf8');
assert.deepEqual([...html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"[^>]*>/g)].map(x=>x[1]),['vendor/qrcode.js','js/password.js','js/app.js']);
assert.ok(!/<script\b(?![^>]*\bsrc=)[^>]*>/i.test(html));
assert.ok(!/\son[a-z]+\s*=/i.test(html));
assert.ok(!fs.existsSync(path.join(root,'dist/tests')));
assert.ok(!fs.existsSync(path.join(root,'dist/.github')));
console.log('Static policy, asset boundary and vendor baseline integrity checks passed; provenance is a separate manual gate.');
