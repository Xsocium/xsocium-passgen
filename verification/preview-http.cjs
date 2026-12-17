const assert=require('node:assert/strict');
const fs=require('node:fs');const crypto=require('node:crypto');
const origin='https://69c09d28.xpassgen.pages.dev';
const expected={'/':'index.html','/css/style.css':'css/style.css','/js/password.js':'js/password.js','/js/app.js':'js/app.js','/vendor/qrcode.js':'vendor/qrcode.js','/vendor/QR-LICENSE.txt':'vendor/QR-LICENSE.txt','/favicon.svg':'favicon.svg','/assets/xsocium-wordmark.svg':'assets/xsocium-wordmark.svg'};
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
async function get(path){const r=await fetch(origin+path,{redirect:'manual',signal:AbortSignal.timeout(15000),headers:{'accept-encoding':'identity'}});return {r,b:Buffer.from(await r.arrayBuffer())}}
(async()=>{
 const headers=Object.fromEntries(fs.readFileSync('candidate/_headers','utf8').split(/\r?\n/).filter(s=>/^\s+[\w-]+:/.test(s)).map(s=>{const i=s.indexOf(':');return [s.slice(0,i).trim().toLowerCase(),s.slice(i+1).trim()]}));
 let rootHash;
 for(const [url,file] of Object.entries(expected)){
  const {r,b}=await get(url);const want=sha(fs.readFileSync('candidate/'+file));assert.equal(r.status,200,url);assert.equal(sha(b),want,url);
  if(url==='/'){rootHash=want;for(const [k,v] of Object.entries(headers))assert.equal(r.headers.get(k),v,k);}
  console.log('PREVIEW_ASSET '+url+' '+r.status+' sha256='+want);
 }
 for(const p of ['/README.md','/tests/password.test.cjs','/.github/workflows/security.yml','/docs/RELEASE-GATE.md','/ci/package-lock.json','/scripts/build-static.cjs','/_headers']){
  const {r,b}=await get(p);const fallback=r.status===200&&sha(b)===rootHash;assert.ok([404,410].includes(r.status)||fallback,'Unexpected response for '+p+': '+r.status);console.log('PREVIEW_EXCLUDED '+p+' '+r.status+' fallback='+fallback);
 }
 console.log('PREVIEW_HTTP_PASS: exact bytes on 8 assets, all configured headers at root, 7 excluded paths not served as files.');
 const insecure='http://'+new URL(origin).host+'/';
 const redirect=await fetch(insecure,{redirect:'manual',signal:AbortSignal.timeout(15000)});
 const location=redirect.headers.get('location');
 assert.ok([301,302,307,308].includes(redirect.status)&&location&&new URL(location,insecure).href===origin+'/','Preview must redirect HTTP to HTTPS');
 await redirect.body?.cancel();
 console.log('PREVIEW_HTTPS_REDIRECT_PASS: '+redirect.status+' '+location);

})().catch(e=>{console.error(e.message);process.exitCode=1});
