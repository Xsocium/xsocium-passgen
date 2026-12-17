const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const http=require('node:http');
const {chromium}=require('playwright-core');
const root=path.resolve(__dirname,'../dist');
const headerLines=fs.readFileSync(path.join(root,'_headers'),'utf8').split(/\r?\n/).filter(x=>/^\s+[\w-]+:/.test(x));
const headers=Object.fromEntries(headerLines.map(x=>{const i=x.indexOf(':');return [x.slice(0,i).trim(),x.slice(i+1).trim()]}));
const types={'.html':'text/html; charset=utf-8','.js':'application/javascript','.css':'text/css','.svg':'image/svg+xml'};
const allowed=new Set(['/','/index.html','/favicon.svg','/assets/xsocium-wordmark.svg','/css/style.css','/js/password.js','/js/app.js','/vendor/qrcode.js']);
const server=http.createServer((req,res)=>{
  const u=new URL(req.url,'http://127.0.0.1');
  if(!allowed.has(u.pathname)){res.writeHead(404,headers);return res.end();}
  const file=path.join(root,u.pathname==='/'?'index.html':u.pathname.slice(1));
  res.writeHead(200,{...headers,'Content-Type':types[path.extname(file)]});
  res.end(fs.readFileSync(file));
});
(async()=>{
  let browser;
  try{
    await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
    const origin='http://127.0.0.1:'+server.address().port;
    browser=await chromium.launch({channel:'chrome',headless:true});
    const context=await browser.newContext({acceptDownloads:true});
    const page=await context.newPage();
    const unexpected=[],errors=[];
    await context.route('**/*',route=>{
      const u=new URL(route.request().url());
      if(u.origin!==origin||!allowed.has(u.pathname)||route.request().method()!=='GET'||(u.search&&!(u.pathname==='/favicon.svg'&&u.search==='?v=xsocium-20261109'))){unexpected.push('unexpected request');return route.abort();}
      return route.continue();
    });
    page.on('pageerror',()=>errors.push('page error'));
    const res=await page.goto(origin);
    assert.equal(res.status(),200);
    assert.ok((await res.headerValue('content-security-policy')).includes("connect-src 'none'"));
    const output=page.locator('#password-output');
    const canvas=page.locator('#qr-canvas');
    const blank=()=>canvas.evaluate(c=>!c.getContext('2d').getImageData(0,0,c.width,c.height).data.some(Boolean));
    await page.locator('#generate-btn').click();
    assert.ok(await output.evaluate(x=>x.value.length===16&&x.type==='password'));
    await page.locator('#qr-toggle').click();
    assert.ok(await canvas.isVisible());
    assert.equal(await blank(),false);
    await page.locator('#qr-toggle').click();
    assert.equal(await blank(),true);
    await page.locator('#qr-toggle').click();
    await page.locator('#clear-btn').click();
    assert.ok(await output.evaluate(x=>x.value===''));
    assert.equal(await blank(),true);
    await page.locator('#generate-btn').click();
    await page.locator('#qr-toggle').click();
    await page.evaluate(()=>window.dispatchEvent(new Event('pagehide')));
    assert.ok(await output.evaluate(x=>x.value===''));
    assert.equal(await blank(),true);
    await page.locator('#generate-btn').click();
    await page.evaluate(()=>Object.defineProperty(window.crypto,'getRandomValues',{value(){throw Error('test failure')},configurable:true}));
    await page.locator('#generate-btn').click();
    assert.ok(await output.evaluate(x=>x.value===''));
    assert.equal(await blank(),true);
    assert.ok(await page.evaluate(()=>localStorage.length===0&&sessionStorage.length===0));
    assert.equal((await context.cookies()).length,0);
    // CSP must reject a same-origin fetch before any request reaches the server.
    assert.equal(await page.evaluate(async()=>{try{await fetch('/index.html');return false}catch{return true}}),true);
    assert.equal(unexpected.length,0);
    assert.equal(errors.length,0);
    console.log('Browser CSP, request allowlist, storage, QR cleanup, pagehide and failed generation checks passed.');
  }finally{if(browser)await browser.close();await new Promise(resolve=>server.close(resolve));}
})().catch(err=>{console.error(err.message);process.exitCode=1;});
