// Public fixed fixtures only; never use account credentials or random user passwords.
const assert=require('node:assert/strict');
require('../candidate/vendor/qrcode.js');
const fixtures=['0123456789ABCDEF','Aa0!#%&()*+,-./:',"Aa0!"+'x'.repeat(60),'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!?'];
for(const value of fixtures){
  const q=globalThis.XsociumQRCode.create(value),n=q.getModuleCount();let bits='';
  for(let y=0;y<n;y++)for(let x=0;x<n;x++)bits+=q.isDark(y,x)?'1':'0';
  const hex=Array.from({length:Math.ceil(bits.length/4)},(_,i)=>parseInt(bits.slice(i*4,i*4+4).padEnd(4,'0'),2).toString(16)).join('');
  assert.ok(n>0);console.log('QR_PUBLIC_FIXTURE='+JSON.stringify({value,n,hex}));
}
