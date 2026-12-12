// node tests/starter.cjs · Playwright >= 1.45 · CHROME_PATH 可选
'use strict';
const assert = require('node:assert/strict');
const { join } = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');

const url = pathToFileURL(join(__dirname, '..', 'assets', 'starter.html')).href;
const widths = [320, 359, 360, 390, 420, 421, 479, 480, 639, 640, 767, 768, 1023, 1024, 1280, 1440];

async function choose(page, attribute, value) {
  const menu = page.locator(`details:visible:has([data-${attribute}])`);
  await menu.locator('summary').click();
  await menu.locator(`[data-${attribute}="${value}"]`).click();
  assert.ok(await menu.locator('summary:focus').count(), `${attribute} 选择后焦点未返回`);
}

async function layout(page) {
  const initialTitle = await page.textContent('#hero-title');
  for (const [lang, theme] of [['zh', 'dark'], ['en', 'light']]) {
    await choose(page, 'language', lang);
    await choose(page, 'set-theme', theme);
    assert.equal((await page.locator('html').getAttribute('lang')).split('-')[0], lang);
    assert.equal(await page.textContent('#hero-title') === initialTitle, lang === 'zh');
    assert.equal(await page.locator('body').getAttribute('data-theme'), theme);
    for (const width of widths) {
      await page.setViewportSize({ width, height: 840 });
      const overflow = await page.evaluate(() => {
        const errors = [];
        const root = document.documentElement;
        if (root.scrollWidth > root.clientWidth) errors.push('document');
        for (const selector of ['.mua-nav', '.mua-demo-top', '.mua-demo-footer']) {
          const box = document.querySelector(selector);
          if (box.scrollWidth > box.clientWidth) errors.push(selector);
          const items = Array.from(box.querySelectorAll('a, summary, button, .mua-ok'),
            el => el.getBoundingClientRect()).filter(rect => rect.width);
          for (const [i, rect] of items.entries()) {
            const prev = items[i - 1];
            if (prev && prev.right > rect.left + 1 && prev.bottom > rect.top + 1) {
              errors.push(`${selector} controls ${i}–${i+1}`);
            }
          }
        }
        return errors;
      });
      assert.deepEqual(overflow, [], `${lang} ${width}px 溢出或重叠 ${overflow}`);
    }
    await page.setViewportSize({ width: 390, height: 844 });
  }
  await choose(page, 'set-theme', 'system');
  for (const colorScheme of ['dark', 'light']) {
    await page.emulateMedia({ colorScheme });
    await page.locator(`body[data-theme="${colorScheme}"]`).waitFor();
  }
  // 首屏容器会裁剪装饰层，页面没有滚动条也不能保证长标题完整可读。
  await page.setViewportSize({ width: 320, height: 480 });
  const fits = await page.locator('#hero-title').evaluate(title => {
    const text = title.firstElementChild;
    const original = text.textContent;
    text.textContent = 'https://example.com/' + 'a'.repeat(96);
    const valid = title.scrollWidth <= title.clientWidth && title.getBoundingClientRect().right <= innerWidth;
    text.textContent = original;
    return valid;
  });
  assert.ok(fits, '320px 长标题被裁切');
}

async function menus(page) {
  const language = page.locator('details:visible:has([data-language]) > summary');
  await language.press('ArrowDown');
  await page.locator('[data-language]:focus').waitFor();
  await page.keyboard.press('Escape');
  assert.ok(await language.evaluate(node => node.matches(':focus') && !node.parentElement.open));

  const mobile = page.locator('#mua-open-mobile');
  await mobile.click();
  await page.locator('#mua-mobile-menu[open] :focus').waitFor();
  await page.keyboard.press('Escape');
  await page.locator('#mua-open-mobile:focus').waitFor();
  await mobile.click();
  await page.locator('#mua-mobile-menu [data-guide]').click();
  await page.locator('#guide[open] :focus').waitFor();
  assert.ok(await page.locator('#mua-mobile-menu').isHidden());
  await page.keyboard.press('Escape');
  await page.locator('#guide').waitFor({ state: 'hidden' });
  await page.waitForFunction(() => getComputedStyle(document.body).overflowY !== 'hidden');

  await page.setViewportSize({ width: 1280, height: 860 });
  await page.locator('#mua-notice-toggle').click();
  await page.locator('#notice-tab:focus').waitFor();
  await page.keyboard.press('ArrowRight');
  await page.locator('#timeline-tab:focus[aria-selected="true"]').waitFor();
  assert.ok(await page.locator('#timeline-panel').isVisible());
  assert.ok(await page.locator('#mua-unread').isHidden());
  await page.keyboard.press('Escape');
  await page.locator('#mua-notice-toggle:focus[aria-expanded="false"]').waitFor();
}

async function checkProtocol(page, id) {
  const tab = page.locator('#demo [role="tab"][aria-selected="true"]');
  assert.equal(await tab.getAttribute('data-protocol-tab'), id);
  assert.equal(await page.locator('#protocol-panel').getAttribute('aria-labelledby'), await tab.getAttribute('id'));
  assert.equal(await page.locator('#demo').getAttribute('data-protocol'), id);
  const path = await page.textContent('#mua-path');
  const endpoint = { chat: '/chat/completions', responses: '/responses', claude: '/messages', gemini: ':generateContent' };
  assert.ok(path.endsWith(endpoint[id]), path);
  assert.ok((await page.textContent('#mua-request')).includes(path));
  const reply = JSON.parse(await page.textContent('#mua-response'));
  const field = { chat: 'choices', responses: 'output', claude: 'content', gemini: 'candidates' };
  assert.ok(reply[field[id]].length);
  const tokens = reply.usageMetadata?.totalTokenCount ?? reply.usage.total_tokens ??
    (reply.usage.input_tokens + reply.usage.output_tokens);
  assert.equal(parseInt(await page.textContent('#mua-tokens'), 10), tokens);
}

async function protocols(page) {
  // 在虚拟时钟上走过轮播和过渡，避免真实等待或碰巧回到起点。
  await page.clock.install({ time: new Date('2026-01-01T00:00:00Z') });
  await page.clock.pauseAt(new Date('2026-01-01T00:01:00Z'));
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.mouse.move(0, 0);
  await page.reload();
  await checkProtocol(page, 'chat');
  await page.clock.runFor(5000);
  await checkProtocol(page, 'responses');
  // 第二轮淡出已开始，焦点进入后，尚未执行的内容替换也应取消。
  await page.clock.runFor(4050);
  await page.locator('#tab-responses').focus();
  await page.clock.runFor(500);
  await checkProtocol(page, 'responses');
  for (const [key, id] of [['ArrowRight', 'claude'], ['End', 'gemini'], ['Home', 'chat']]) {
    await page.keyboard.press(key);
    assert.ok(await page.locator(`#tab-${id}:focus`).count());
    await checkProtocol(page, id);
  }
  await page.locator('#content').focus();
  await page.clock.runFor(10000);
  await checkProtocol(page, 'chat');
  await page.locator('#mua-auto-toggle').press('Enter');
  await page.clock.runFor(5000);
  await checkProtocol(page, 'responses');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.locator('#mua-auto-toggle:disabled').waitFor();
  await page.clock.runFor(5000);
  await checkProtocol(page, 'responses');
  await page.locator('#tab-claude').press('Enter');
  await checkProtocol(page, 'claude');
  await page.locator('[data-example="chat"]').click();
  await checkProtocol(page, 'chat');
  await page.locator('#tab-chat:focus').waitFor();
}

async function copyExamples(page) {
  // 模拟写入成功和无剪贴板权限两条路径，绝不改动本机剪贴板。
  await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', {
    configurable: true, value: { writeText: async text => { window.copied = text; } },
  }));
  await page.locator('[data-copy="mua-request"]').click();
  assert.equal(await page.evaluate(() => window.copied), await page.textContent('#mua-request'));
  await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', { value: undefined }));
  for (const id of ['mua-request', 'mua-response']) {
    await page.locator(`[data-copy="${id}"]`).click();
    assert.equal(await page.evaluate(() => getSelection().toString()), await page.textContent('#' + id));
  }
}

async function staticContent(browser) {
  const page = await browser.newPage({ offline: true, javaScriptEnabled: false });
  await page.goto(url);
  for (const id of ['hero-title', 'mua-request', 'mua-response', 'features']) {
    assert.ok(await page.locator('#' + id).isVisible(), id);
  }
  assert.equal(await page.locator('button:visible, [data-guide]:visible').count(), 0, '禁用脚本后仍显示无效操作');
  await page.close();
}

async function main() {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined });
  try {
    const page = await browser.newPage({ offline: true, reducedMotion: 'reduce', colorScheme: 'light' });
    page.setDefaultTimeout(5000);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('requestfailed', request => errors.push(request.url()));
    await page.route(/^https?:/, route => { errors.push(route.request().url()); return route.abort(); });
    await page.goto(url);
    await layout(page);
    await menus(page);
    await protocols(page);
    await copyExamples(page);
    await staticContent(browser);
    assert.deepEqual(errors, []);
    console.log(`starter OK · ${widths.length} widths × 2 locales · menus · themes · protocols · offline`);
  } finally {
    await browser.close();
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
