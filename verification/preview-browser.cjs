const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const http=require('node:http');
const {chromium}=require('playwright-core');
const origin='https://bbde9794.xpassgen.pages.dev';
const allowed=new Set(['/','/index.html','/favicon.svg','/assets/xsocium-wordmark.svg','/css/style.css','/js/password.js','/js/app.js','/vendor/qrcode.js']);
(async()=>{
  let browser;
  try{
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
    assert.ok(await page.evaluate(()=>window.isSecureContext));
    assert.equal(await output.inputValue(),'');
    await page.locator('#generate-btn').click();
    assert.ok(await output.evaluate(x=>x.value.length===16&&x.type==='password'));
    await page.locator('#visibility-btn').click();
    assert.ok(await output.evaluate(x=>x.type==='text'));
    await page.locator('#visibility-btn').click();
    assert.ok(await output.evaluate(x=>x.type==='password'));
    await page.locator('#qr-toggle').click();
    assert.ok(await canvas.isVisible());
    assert.equal(await blank(),false);
    await page.locator('#qr-toggle').click();
    assert.equal(await blank(),true);
    await page.locator('#qr-toggle').click();
    // Delay the QR PNG callback, clear the application, then release the callback.
    // No password or image content is printed; the test uses generated disposable data.
    let downloads=0;
    page.on('download',()=>downloads++);
    await page.evaluate(()=>{const canvas=document.getElementById('qr-canvas');canvas.toBlob=cb=>{window.__testPending=cb}});
    await page.locator('#download-btn').click();
    await page.locator('#clear-btn').click();
    await page.evaluate(()=>{window.__testPending(new Blob(['test'],{type:'image/png'}));delete window.__testPending;delete document.getElementById('qr-canvas').toBlob;});
    assert.equal(downloads,0);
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
    console.log('PREVIEW_BROWSER_PASS: secure context, mask/reveal, CSP, request allowlist, storage, QR cleanup, deferred download invalidation, pagehide and failed generation.');
  }finally{if(browser)await browser.close();}
})().catch(err=>{console.error(err.message);process.exitCode=1;});
