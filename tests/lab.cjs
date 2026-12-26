// node tests/lab.cjs · Playwright · CHROME_PATH 可选
'use strict';
const assert = require('node:assert/strict');
const { readFile } = require('node:fs/promises');
const { join } = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');

async function main() {
  const browser = await chromium.launch({ executablePath:process.env.CHROME_PATH || undefined });
  try {
    const page = await browser.newPage({ offline:true, acceptDownloads:true });
    page.setDefaultTimeout(5000);
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.route(/^https?:/, route => { errors.push(route.request().url()); return route.abort(); });
    await page.goto(pathToFileURL(join(__dirname,'..','assets','lab.html')).href);
    const css = page.locator('#css');
    const recipe = () => css.inputValue();
    const base = await recipe();
    const sample = node => {
      const layer = selector => getComputedStyle(node,selector);
      const main = layer(null);
      return {
        background:main.backgroundColor, wave:main.backgroundImage, glow:layer('::before').opacity,
        grid:layer('::after').opacity, size:layer('::after').backgroundSize,
        colors:layer('::before').backgroundImage, mask:layer('::after').maskImage,
        hit:layer('::before').pointerEvents,
      };
    };
    const stage = page.locator('.mua-surface');
    const initial = await stage.evaluate(sample);
    assert.equal(initial.background,'rgb(30, 30, 30)');
    assert.equal(initial.glow,'0.12');
    assert.equal(initial.grid,'0.08');
    // Browsers serialize the shared size once or repeat it for each grid axis.
    assert.deepEqual([...new Set(initial.size.split(/,\s*/))],['64px 64px']);
    assert.notEqual(initial.wave,'none');
    assert.notEqual(initial.mask,'none');
    assert.equal(initial.hit,'none');

    for (const width of [320,390,600,601,768,900,901,1280]) {
      await page.setViewportSize({width,height:812});
      for (const lang of ['zh-CN','en']) {
        assert.equal(await page.getAttribute('html','lang'),lang);
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth &&
          [...document.querySelectorAll('.panel,header,button,.stage')].every(el => el.scrollWidth <= el.clientWidth + 1)),
        `${lang} ${width}px overflow`);
        await page.click('#lang');
      }
    }
    await page.click('[data-palette="1"]');
    assert.notEqual((await stage.evaluate(sample)).colors, initial.colors);
    await page.locator('#glow').press('End');
    await page.locator('#grid').press('Home');
    await page.locator('#spacing').press('ArrowRight');
    const custom = await stage.evaluate(sample);
    assert.equal(custom.glow,'0.6');
    assert.equal(custom.grid,'0');
    assert.deepEqual([...new Set(custom.size.split(/,\s*/))],['68px 68px']);
    await page.click('[data-mode="light"]');
    assert.equal((await stage.evaluate(sample)).glow,'0.25');
    await page.click('[data-palette="2"]');
    await page.uncheck('#wave');
    assert.equal((await stage.evaluate(sample)).wave,'none');
    assert.ok(!(await recipe()).includes('data:image'));
    await page.click('#reset');
    await page.click('[data-mode="dark"]');
    assert.deepEqual(await stage.evaluate(sample),custom,'切换主题后丢失调色结果');

    // 把下载结果单独放进空页面，不依赖实验室的脚本、预览样式或全局变量。
    const pending = page.waitForEvent('download');
    await page.click('#download');
    const file = await pending;
    assert.equal(file.suggestedFilename(),'myui-a-dark.css');
    const exported = await readFile(await file.path(), 'utf8');
    assert.equal(exported,await recipe());
    const host = await browser.newPage({ offline:true });
    await host.setContent('<section class="mua-surface"><button>Test</button></section><aside></aside>');
    await host.addStyleTag({ content:exported });
    assert.deepEqual(await host.locator('section').evaluate(sample),custom);
    assert.equal(await host.locator('aside').evaluate(n => getComputedStyle(n).backgroundImage),'none');
    await host.click('button',{timeout:3000});
    await host.close();

    // 不读取、不改动系统剪贴板。
    await page.evaluate(() => Object.defineProperty(navigator,'clipboard',{
      configurable:true, value:{writeText:async text => { window.copied = text; }},
    }));
    await page.click('#copy');
    assert.equal(await page.evaluate(() => window.copied),exported);
    await page.evaluate(() => Object.defineProperty(navigator,'clipboard',{value:undefined}));
    await page.click('#copy');
    assert.ok(await css.isVisible());
    assert.equal(await css.evaluate(n => n.value.slice(n.selectionStart,n.selectionEnd)),exported);
    await page.click('#reset');
    assert.equal(await recipe(),base);
    assert.deepEqual(errors,[]);
    console.log('lab OK · 8 widths × 2 locales · palettes · keyboard · download · standalone CSS · clipboard fallback');
  } finally {
    await browser.close();
  }
}
main().then(() => require('./studio.cjs')()).catch(error => { console.error(error); process.exitCode = 1; });
