// 由 lab.cjs 串行调用，也可以单独运行。全部使用离线的本地文件。
'use strict';
const assert = require('node:assert/strict');
const { readFile } = require('node:fs/promises');
const { join } = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');

async function testStudio() {
  const browser = await chromium.launch({executablePath:process.env.CHROME_PATH || undefined});
  try {
    const p = await browser.newPage({offline:true, acceptDownloads:true, reducedMotion:'reduce'});
    p.setDefaultTimeout(5000);
    const errors = [];
    p.on('pageerror', e => errors.push(e.message));
    await p.route(/^https?:/, route => {errors.push(route.request().url()); return route.abort();});
    await p.goto(pathToFileURL(join(__dirname,'..','assets','studio.html')).href);
    const css = () => p.inputValue('#css');
    const original = await css();
    const selected = async id => assert.equal(await p.getAttribute(id,'aria-pressed'),'true',id);
    const download = async (id,ext) => {
      const [d] = await Promise.all([p.waitForEvent('download'),p.click(id)]);
      assert.equal(d.suggestedFilename(),'myui-a-theme.'+ext);
      return readFile(await d.path(),'utf8');
    };
    const widths = [320,360,390,610,611,768,830,831,1020,1021,1280,1440];
    for (const lang of ['zh-CN','en']) {
      assert.equal(await p.getAttribute('html','lang'),lang);
      for (const mode of ['dark','light']) {
        await p.click(`[data-mode="${mode}"]`);
        for (const width of widths) {
          await p.setViewportSize({width,height:810});
          const spills = await p.evaluate(() => [...document.querySelectorAll('html,body,main,aside,.card,.bar,.row,.chips,.stage,#app,.item,.summary')]
            .filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>e.id||e.className||e.tagName));
          assert.deepEqual(spills,[],`${width} ${lang} ${mode}`);
        }
      }
      if (lang==='zh-CN') await p.click('#lang');
    }
    await p.click('#reset');
    await p.click('#phone');
    assert.equal((await p.locator('#shell').boundingBox()).width,390);
    await p.keyboard.press('/');
    assert.ok(await p.locator('#query:focus').count());
    await p.fill('#query','LUMEN');
    await selected('[data-case=ready]');
    assert.equal(await p.locator('.item').count(),1);
    await p.click('[data-case=error]');
    await p.focus('#recover');
    await p.keyboard.press('Enter');
    await selected('[data-case=loading]');
    assert.ok(await p.locator('#query:focus').count());
    assert.equal(await p.locator('.spin').evaluate(n=>getComputedStyle(n).animationName),'none');
    await p.waitForSelector('.item');
    assert.equal(await p.inputValue('#query'),'LUMEN');
    assert.match(await p.innerText('#results'),/Lumen API/);
    await p.click('#refresh');
    await p.fill('#query','z'.repeat(120));
    await selected('[data-case=empty]');
    await p.click('[data-case=error]');
    // Give the cancelled refresh a full cycle to expose stale responses.
    await p.waitForTimeout(1000);
    await selected('[data-case=error]');
    await p.click('#recover');
    await p.waitForSelector('[data-case=empty][aria-pressed=true]');
    await p.click('#recover');
    assert.equal(await p.inputValue('#query'),'');
    assert.equal(await p.locator('.item').count(),3);
    await p.click('[data-case=loading]');
    await p.click('#recover');
    await selected('[data-case=ready]');
    await p.fill('#hex','12ef');
    assert.ok(await p.isDisabled('#download'));
    assert.equal(await css(),original);
    await p.press('#hex','Escape');
    assert.ok(await p.isEnabled('#download'));
    for (const [hex,ink,ratio] of [['#000000','#FFFFFF','21.00'],['#FFFFFF','#000000','21.00'],['#777777','#000000','4.69'],['#757575','#FFFFFF','4.61']]) {
      await p.fill('#hex',hex);
      assert.equal(await p.textContent('#score'),ratio+' : 1');
      assert.ok((await css()).includes('--mua-on-brand: '+ink));
    }
    await p.fill('#hex','20252f');
    assert.match(await css(),/--mua-plot: #F4F6FD/);
    await p.click('button[value="#52D4BE"]');
    await p.press('#radius','End');
    await p.click('[data-mode=light]');
    assert.equal(await p.inputValue('#hex'),'#2741BD');
    await p.press('#radius','Home');
    await p.fill('#hex','#1346ad');
    const text = await download('#download','css');
    assert.equal(text,await css());
    const json = await download('#save','json');
    const config = JSON.parse(json);
    assert.deepEqual(config,{version:1,dark:{brand:'#52D4BE',radius:24},light:{brand:'#1346AD',radius:0}});
    const other = await browser.newPage({offline:true});
    await other.setContent('<section class="mua-console"><button>Test</button></section><aside>Host</aside>');
    await other.addStyleTag({content:text+' .mua-console button {background:var(--mua-brand); color:var(--mua-on-brand); border-radius:var(--mua-radius)}'});
    const sample = el => {
      const s = getComputedStyle(el);
      return [s.backgroundColor,s.color,s.borderRadius];
    };
    for (const key of ['dark','light']) {
      await p.click(`[data-mode="${key}"]`);
      await other.locator('section').evaluate((el,value)=>el.dataset.theme=value,key);
      assert.deepEqual(await other.locator('button').evaluate(sample),await p.locator('#refresh').evaluate(sample));
    }
    assert.equal(await other.locator('aside').evaluate(n=>getComputedStyle(n).getPropertyValue('--mua-brand')),'');
    await other.close();
    const load = async data => {
      await p.setInputFiles('#file',{name:'pair.json',mimeType:'application/json',buffer:Buffer.from(data)});
    };
    await p.click('#reset');
    assert.equal(await css(),original);
    for (const bad of ['{}','{',' '.repeat(4200)+json,json.replace('#1346AD','red; }'),json.replace('24','25'),json.replace('24','1.2')]) {
      await load(bad);
      await p.waitForFunction(()=>document.getElementById('report').textContent.startsWith('Invalid'));
      assert.equal(await css(),original);
      await p.click('#reset');
    }
    await load(json);
    await p.waitForFunction(()=>document.getElementById('report').textContent.includes('loaded'));
    assert.equal(await css(),text);
    await p.evaluate(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async v=>{window.saved=v;}}}));
    await p.click('#copy');
    assert.equal(await p.evaluate(()=>window.saved),text);
    await p.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:undefined}));
    await p.click('#copy');
    assert.equal(await p.locator('#css').evaluate(n=>n.value.slice(n.selectionStart,n.selectionEnd)),text);
    assert.deepEqual(errors,[]);
    console.log('studio OK · 12 widths × 2 languages × 2 themes · search, retry, cancellation, contrast, CSS isolation, JSON round trip');
  } finally {
    await browser.close();
  }
}
module.exports = testStudio;
if (require.main===module) testStudio().catch(error=>{console.error(error); process.exitCode=1;});
