// Read-only baseline observation; not a release acceptance test or required check.
const {createHash}=require('node:crypto');
const common={'/js/password.js':'822ebfbe63d91391a939dee2ef2fbeaef60076a7','/js/app.js':'8c756e1594758fe4daea7e12fe3f4b4ba8faedfc','/vendor/qrcode.js':'f7a45ac45218fcf3dd456704080244e0973735c3','/vendor/QR-LICENSE.txt':'07e74fd549beb4325c0f05f1085713d60fdca9f3'};
const primary={'/':'2e57451876f07277a9fb2550ea31d12e9081760f','/css/style.css':'0ba86306d1b1c195293c83b3354e3c24e5df847b',...common};
const legacy={'/':'fc3703f21eec4e3ecde3866b9b04be1577f2a9e9','/css/style.css':'f6c68bdd4db575b2c11ba279fa84f8af9a1bcdd3',...common};
const domains=[['https://passgen.xsocium.com',primary],['https://xpassgen.xsocium.com',primary],['https://xpassgen.pages.dev',primary],['https://xsocium-passgen.pages.dev',legacy]];
function hash(data){return createHash('sha1').update('blob '+data.length+'\0').update(data).digest('hex')}
async function read(origin,path){
  const res=await fetch(origin+path,{redirect:'manual',signal:AbortSignal.timeout(15000),headers:{'accept-encoding':'identity'}});
  const data=Buffer.from(await res.arrayBuffer());
  return {status:res.status,hash:hash(data),headers:Object.fromEntries([...res.headers].filter(([k])=>['content-security-policy','x-frame-options','x-content-type-options','referrer-policy','permissions-policy','content-type','location'].includes(k)))};
}
(async()=>{
  let failed=false;
  for(const [origin,expected] of domains){
    const assets={},nonAssets={};
    for(const [path,sha] of Object.entries(expected)){
      try{const x=await read(origin,path);assets[path]={status:x.status,hash:x.hash,matches:x.status===200&&x.hash===sha,...(path==='/'?{headers:x.headers}:{})};if(!assets[path].matches)failed=true;}
      catch(e){assets[path]={error:e.name};failed=true}
    }
    const h=assets['/'].headers||{},csp=h['content-security-policy']||'';
    const headersOK=["default-src 'none'","connect-src 'none'","script-src 'self'","frame-ancestors 'none'","form-action 'none'","base-uri 'none'"].every(s=>csp.includes(s))&&!/unsafe-inline|unsafe-eval/.test(csp)&&h['x-content-type-options']==='nosniff'&&h['x-frame-options']==='DENY'&&h['referrer-policy']==='no-referrer';
    if(!headersOK)failed=true;
    for(const path of ['/README.md','/tests/password.test.cjs']){
      try{const x=await read(origin,path);nonAssets[path]={status:x.status,hash:x.hash,contentType:x.headers['content-type'],exposed:x.status===200&&x.hash!==expected['/']};}
      catch(e){nonAssets[path]={error:e.name}}
    }
    console.log('BASELINE_OBSERVATION='+JSON.stringify({origin,headersOK,assets,nonAssets}));
  }
  if(failed)process.exitCode=1;
})().catch(e=>{console.error(e.name);process.exitCode=1});
