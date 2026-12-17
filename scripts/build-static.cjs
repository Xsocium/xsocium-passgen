const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const output=path.join(root,'dist');
const assets=['index.html','_headers','favicon.svg','assets/xsocium-wordmark.svg','css/style.css','js/password.js','js/app.js','vendor/qrcode.js','vendor/QR-LICENSE.txt'];
fs.rmSync(output,{recursive:true,force:true});
for(const file of assets){
  const source=path.join(root,file);
  if(!fs.lstatSync(source).isFile())throw Error('Nonregular asset: '+file);
  const target=path.join(output,file);
  fs.mkdirSync(path.dirname(target),{recursive:true});
  fs.copyFileSync(source,target);
}
console.log('Static release directory built: '+assets.length+' allowlisted files');
