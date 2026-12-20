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
    const requestedPreview=process.env.PASSGEN_PREVIEW_ORIGIN;
    // The optional live mode is limited to immutable deployment URLs of our Pages project.
    // The ordinary required security CI job always uses the local fixture server.
    if(requestedPreview&&!/^https:\/\/[a-f0-9]{8}\.xpassgen\.pages\.dev$/.test(requestedPreview))throw Error('Only a pinned PassGen preview origin is allowed');
    if(!requestedPreview)await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
    const origin=requestedPreview||('http://127.0.0.1:'+server.address().port);
    browser=await chromium.launch({channel:'chrome',headless:true,ignoreDefaultArgs:['--disable-back-forward-cache']});
    const context=await browser.newContext({acceptDownloads:true});
    await context.grantPermissions(['clipboard-read','clipboard-write'],{origin});
    await context.addInitScript(()=>window.addEventListener('pageshow',e=>{window.__passgenTestRestored=e.persisted}));
    const page=await context.newPage();
    const unexpected=[],errors=[];
    await context.route('**/*',route=>{
      const u=new URL(route.request().url());
      if(u.origin!==origin||!allowed.has(u.pathname)||route.request().method()!=='GET'||(u.search&&!(u.pathname==='/favicon.svg'&&u.search==='?v=xsocium-20261109')&&!(u.pathname==='/css/style.css'&&u.search==='?v=20261220-randomlab-style')&&!(u.pathname==='/js/app.js'&&u.search==='?v=20261220-randomlab-label'))){unexpected.push('unexpected request');return route.abort();}
      return route.continue();
    });
    page.on('pageerror',()=>errors.push('page error'));
    const res=await page.goto(origin);
    assert.equal(res.status(),200);
    assert.ok((await res.headerValue('content-security-policy')).includes("connect-src 'none'"));
    assert.equal(await page.evaluate(()=>window.isSecureContext),true);
    assert.equal(await page.locator('link[rel="stylesheet"]').getAttribute('href'),'css/style.css?v=20261220-randomlab-style');
    for(const selector of ['.platform-header','.platform-footer']){
      assert.equal(await page.locator(selector).evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(16, 46, 51)');
    }
    assert.equal(await page.locator('body').evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(244, 243, 237)');
    assert.match(await page.locator('h1').evaluate(el=>getComputedStyle(el).fontFamily),/^Georgia/);
    assert.equal(await page.locator('#generate-btn').evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(0, 107, 86)');
    const buttonStyle=await page.locator('#language-toggle').evaluate(el=>{const s=getComputedStyle(el);return [s.backgroundColor,s.borderColor,s.color]});
    assert.deepEqual(buttonStyle,['rgba(0, 0, 0, 0)','rgb(167, 192, 185)','rgb(255, 254, 250)']);
    const logo=page.locator('.platform-nav .brand-mark');
    assert.ok(await logo.evaluate(img=>img.complete&&img.naturalWidth>0));
    assert.equal(await page.locator('.platform-nav [aria-current="page"]').textContent(),'PassGen');
    for(const width of [320,390,1366]){
      await page.setViewportSize({width,height:844});
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      assert.ok(await page.locator('.platform-nav').evaluate(nav=>nav.scrollWidth<=nav.clientWidth));
      assert.ok(await page.locator('#language-toggle').isVisible());
      assert.ok(await page.locator('.passgen-method').evaluate(note=>note.scrollWidth<=note.clientWidth));
    }
    assert.equal(await page.locator('html').getAttribute('lang'),'en');
    assert.equal(await page.locator('#language-toggle').textContent(),'DE');
    assert.equal(await page.locator('[data-i18n="eyebrow"]').textContent(),'RANDOMLAB / PASSWORD UTILITY');
    assert.equal(await page.locator('#generate-btn').textContent(),'Generate password');
    const method=page.locator('.passgen-method');
    const summary=method.locator('summary');
    assert.ok(await summary.getByText('How PassGen works',{exact:true}).isVisible());
    await summary.focus();
    await page.keyboard.press('Enter');
    assert.equal(await method.locator('div[lang="en"] li:visible').count(),3);
    assert.equal(await method.locator('div[lang="de"] li:visible').count(),0);
    await page.locator('#language-toggle').click();
    assert.equal(await page.locator('html').getAttribute('lang'),'de');
    assert.equal(await page.locator('[data-i18n="eyebrow"]').textContent(),'RANDOMLAB / PASSWORT-WERKZEUG');
    assert.ok(await summary.getByText('So funktioniert PassGen',{exact:true}).isVisible());
    assert.equal(await method.locator('div[lang="de"] li:visible').count(),3);
    assert.equal(await method.locator('div[lang="en"] li:visible').count(),0);
    assert.equal(await page.locator('#generate-btn').textContent(),'Passwort generieren');
    for(const width of [320,390]){
      await page.setViewportSize({width,height:844});
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    }
    await page.setViewportSize({width:1366,height:844});
    await page.locator('#language-toggle').click();
    assert.equal(await page.locator('html').getAttribute('lang'),'en');
    assert.equal(await page.locator('#generate-btn').textContent(),'Generate password');
    await summary.click();
    const output=page.locator('#password-output');
    const canvas=page.locator('#qr-canvas');
    const blank=()=>canvas.evaluate(c=>!c.getContext('2d').getImageData(0,0,c.width,c.height).data.some(Boolean));
    await page.locator('#generate-btn').click();
    assert.ok(await output.evaluate(x=>x.value.length===16&&x.type==='password'));
    await page.locator('#visibility-btn').click();
    assert.ok(await output.evaluate(x=>x.type==='text'));
    await page.locator('#visibility-btn').click();
    assert.ok(await output.evaluate(x=>x.type==='password'));
    // Actual clipboard operation in an isolated CI browser; compare only booleans.
    await page.evaluate(()=>navigator.clipboard.writeText(''));
    try{
      await page.locator('#copy-btn').click();
      await page.waitForFunction(()=>document.getElementById('status').textContent==='Password copied to clipboard.');
      assert.ok(await page.evaluate(async()=>await navigator.clipboard.readText()===document.getElementById('password-output').value));
    }finally{await page.evaluate(()=>navigator.clipboard.writeText(''));}
    await page.locator('#qr-toggle').click();
    assert.ok(await canvas.isVisible());
    assert.equal(await blank(),false);
    // Inspect an actual downloaded PNG and decode its raster in the browser.
    // The generated test secret and PNG bytes are never logged or published.
    const [download]=await Promise.all([page.waitForEvent('download'),page.locator('#download-btn').click()]);
    try{
      assert.equal(download.suggestedFilename(),'xsocium-password-qr.png');
      const png=fs.readFileSync(await download.path());
      assert.ok(png.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])));
      assert.equal(png.readUInt32BE(16),512);assert.equal(png.readUInt32BE(20),512);
      assert.ok(await page.evaluate(async bytes=>{
        const image=await createImageBitmap(new Blob([Uint8Array.from(bytes)],{type:'image/png'}));
        try{
          const source=document.getElementById('qr-canvas'),copy=document.createElement('canvas');
          copy.width=image.width;copy.height=image.height;
          if(copy.width!==source.width||copy.height!==source.height)return false;
          const ctx=copy.getContext('2d');ctx.drawImage(image,0,0);
          const a=ctx.getImageData(0,0,copy.width,copy.height).data;
          const b=source.getContext('2d').getImageData(0,0,source.width,source.height).data;
          return a.length===b.length&&a.every((v,i)=>v===b[i]);
        }finally{image.close()}
      },Array.from(png)));
    }finally{await download.delete();}
    await page.locator('#qr-toggle').click();
    assert.equal(await blank(),true);
    await page.locator('#qr-toggle').click();
    // Intercept the delayed callback and detect synchronous object URL creation.
    await page.evaluate(()=>{
      const c=document.getElementById('qr-canvas');
      c.toBlob=cb=>{window.__passgenTestQrCallback=cb};
      window.__passgenTestCreate=URL.createObjectURL;
      window.__passgenTestUrls=0;
      URL.createObjectURL=(...args)=>{window.__passgenTestUrls++;return window.__passgenTestCreate.apply(URL,args)};
    });
    await page.locator('#download-btn').click();
    assert.equal(await page.evaluate(()=>typeof window.__passgenTestQrCallback),'function');
    await page.locator('#clear-btn').click();
    assert.equal(await page.evaluate(()=>{
      try{window.__passgenTestQrCallback(new Blob(['fixed test'],{type:'image/png'}));return window.__passgenTestUrls}
      finally{URL.createObjectURL=window.__passgenTestCreate;delete document.getElementById('qr-canvas').toBlob;delete window.__passgenTestQrCallback;delete window.__passgenTestCreate;delete window.__passgenTestUrls}
    }),0);
    assert.ok(await output.evaluate(x=>x.value===''));
    assert.equal(await blank(),true);
    // Deferred clipboard completion must not overwrite the clear status.
    await page.locator('#generate-btn').click();
    await page.evaluate(()=>{navigator.clipboard.writeText=()=>new Promise(resolve=>{window.__passgenTestCopyResolve=resolve})});
    await page.locator('#copy-btn').click();
    assert.equal(await page.evaluate(()=>typeof window.__passgenTestCopyResolve),'function');
    await page.locator('#clear-btn').click();
    assert.ok(await page.evaluate(async()=>{
      const status=document.getElementById('status'),before=status.textContent;
      try{window.__passgenTestCopyResolve();await Promise.resolve();return status.textContent===before}
      finally{delete navigator.clipboard.writeText;delete window.__passgenTestCopyResolve}
    }));
    // Real navigation away and back. Report whether BFCache actually restored
    // the document rather than claiming that a normal reload proves BFCache.
    await page.locator('#generate-btn').click();
    await page.locator('#qr-toggle').click();
    await page.evaluate(()=>{window.__passgenTestRestored=undefined});
    await page.goto('about:blank');
    // BFCache restoration need not dispatch DOMContentLoaded again. Wait for
    // committed history navigation and the pageshow observation instead.
    await page.goBack({waitUntil:'commit'});
    await page.waitForURL(origin+'/',{waitUntil:'commit'});
    await page.locator('#generate-btn').waitFor();
    await page.waitForFunction(()=>typeof window.__passgenTestRestored==='boolean');
    assert.ok(await output.evaluate(x=>x.value===''));
    assert.equal(await blank(),true);
    console.log('Navigation return cleared output; BFCache restoration observed: '+String(await page.evaluate(()=>window.__passgenTestRestored===true)));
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
    assert.equal(await page.evaluate(async()=>typeof indexedDB.databases==='function'&&(await indexedDB.databases()).length===0),true);
    assert.equal(await page.evaluate(async()=>!!navigator.serviceWorker&&(await navigator.serviceWorker.getRegistrations()).length===0),true);
    assert.equal(await page.evaluate(async()=>!!window.caches&&(await caches.keys()).length===0),true);
    // CSP must reject a same-origin fetch before any request reaches the server.
    assert.equal(await page.evaluate(async()=>{try{await fetch('/index.html');return false}catch{return true}}),true);
    assert.equal(unexpected.length,0);
    assert.equal(errors.length,0);
    console.log('Browser security PASS: secure context, mask/reveal, actual clipboard and PNG raster, deferred callback invalidation, navigation/pagehide cleanup, storage/cookies/IndexedDB/service workers/cache, CSP, request allowlist and RNG failure.');
  }finally{if(browser)await browser.close();if(server.listening)await new Promise(resolve=>server.close(resolve));}
})().catch(err=>{console.error(err.message);process.exitCode=1;});
