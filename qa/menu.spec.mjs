import { test, expect } from '@playwright/test';
import pixelmatch from 'pixelmatch';
import { PNG } from 'pngjs';
const errors=new WeakMap();
test.beforeEach(async ({page})=>{
  const list=[]; errors.set(page,list);
  page.on('pageerror',e=>list.push(e.message));
  // Keep external fonts/network out of deterministic local tests.
  await page.route('https://fonts.googleapis.com/**',r=>r.abort());
  await page.route('https://fonts.gstatic.com/**',r=>r.abort());
  await page.goto('/');
  await expect(page.locator('#booCrewGrid .crewCard')).toHaveCount(8);
});
test.afterEach(async ({page})=>{expect(errors.get(page)).toEqual([]);});
test('startup, character selection, nickname, palette and modes',async({page})=>{
  const cards=page.locator('#booCrewGrid .crewCard');
  await expect(page.locator('#selectedGhostPortrait svg')).toBeVisible();
  await expect(page.locator('#modeChooser [data-mode=classic]')).toHaveAttribute('aria-checked','true');
  await cards.nth(1).click();
  await expect(page.locator('#playerDisplayName')).toHaveValue('Gusty');
  await page.locator('#playerDisplayName').fill('Tester');
  await cards.nth(2).click();
  await expect(page.locator('#playerDisplayName')).toHaveValue('Tester');
  await page.locator('#playerDisplayName').fill('');
  await cards.nth(3).click();
  await expect(page.locator('#playerDisplayName')).toHaveValue('Starshine');
  const colors=page.locator('#palettePicker .swatch');
  await expect(colors).toHaveCount(7);
  await colors.nth(0).click();
  await expect(page.locator('#selectedName')).toHaveText('Red Rum');
  await page.locator('#highContrastToggle').check();
  await expect(page.locator('#selectedName')).toHaveText('Vivid Red');
  await page.locator('[data-mode=fourway]').click();
  await expect(page.locator('[data-mode=fourway]')).toHaveAttribute('aria-checked','true');
  await page.locator('[data-mode=coop]').click();
  await expect(page.locator('#startBtn')).toContainText('CO-OP');
});
test('solo starts and renders HUD',async({page})=>{
  await page.locator('#startBtn').click();
  await expect(page.locator('#menu')).toHaveClass(/hidden/);
  await expect(page.locator('#hud')).toBeVisible();
  await expect(page.locator('#game')).toBeVisible();
  await page.keyboard.down('ArrowRight');
  await page.waitForTimeout(500);
  await page.keyboard.up('ArrowRight');
  await expect(page.locator('#clock')).toHaveText(/^\d:\d\d$/);
});
test('join drawer accepts room code and reports a failed request',async({page})=>{
  await page.route('https://ghost-duel-rooms.jonathanjoyner.workers.dev/**',r=>r.abort());
  await page.locator('#quickJoinRoom').click();
  await expect(page.locator('#onlineCode')).toBeVisible();
  await page.locator('#onlineCode').fill('ABC234');
  await page.locator('#onlineJoin').click();
  await expect(page.locator('#onlineStatus')).toContainText(/fail|error|unable|could not|network|load/i,{timeout:15000});
});
test('responsive menu geometry and screenshot evidence',async({page},testInfo)=>{
  const metrics=await page.locator('#modeChooser .modeCard').evaluateAll(cards=>cards.map(card=>{
    const icon=card.querySelector('.modeIcon svg'),label=card.querySelector('b');
    const a=card.getBoundingClientRect(),b=icon.getBoundingClientRect(),c=label.getBoundingClientRect();
    const overlap=Math.min(b.right,c.right)-Math.max(b.left,c.left)>1&&Math.min(b.bottom,c.bottom)-Math.max(b.top,c.top)>1;
    return {width:a.width,iconWidth:b.width,iconHeight:b.height,overlap,inside:b.left>=a.left-1&&b.right<=a.right+1&&b.top>=a.top-1&&b.bottom<=a.bottom+1};
  }));
  expect(metrics).toHaveLength(3);
  for(const m of metrics){expect(m.overlap).toBe(false);expect(m.inside).toBe(true);expect(m.iconWidth).toBeLessThanOrEqual(65);}
  await expect(page.locator('#startBtn')).toBeVisible();
  await page.locator('#startBtn').scrollIntoViewIfNeeded();
  await testInfo.attach('menu-actions',{body:await page.screenshot({animations:'disabled'}),contentType:'image/png'});
  await page.locator('#booCrewGrid').scrollIntoViewIfNeeded();
  await testInfo.attach('menu-characters',{body:await page.screenshot({animations:'disabled'}),contentType:'image/png'});
});

test('compare menu screenshots against approved Alpha 35 reference',async({page},testInfo)=>{
  const reference=await page.context().newPage();
  try {
    await reference.route('https://fonts.googleapis.com/**',r=>r.abort());
    await reference.route('https://fonts.gstatic.com/**',r=>r.abort());
    await reference.goto('http://127.0.0.1:8001/');
    await expect(reference.locator('#booCrewGrid .crewCard')).toHaveCount(8);
    for(const p of [page,reference]){
      await p.addStyleTag({content:'*,*::before,*::after{animation:none!important;transition:none!important;scroll-behavior:auto!important} #game{visibility:hidden}'});
      await p.evaluate(()=>document.fonts.ready);
      await p.locator('#menuPanel').evaluate(el=>el.scrollTop=0);
    }
    for(const [name,selector] of [['characters','#booCrewGrid'],['actions','#startBtn']]){
      for(const p of [page,reference])await p.locator(selector).scrollIntoViewIfNeeded();
      const before=await reference.screenshot({animations:'disabled',caret:'hide'});
      const after=await page.screenshot({animations:'disabled',caret:'hide'});
      await testInfo.attach(name+'-reference',{body:before,contentType:'image/png'});
      await testInfo.attach(name+'-current',{body:after,contentType:'image/png'});
      const a=PNG.sync.read(before),b=PNG.sync.read(after);
      expect([b.width,b.height]).toEqual([a.width,a.height]);
      const diff=new PNG({width:a.width,height:a.height});
      const pixels=pixelmatch(a.data,b.data,diff.data,a.width,a.height,{threshold:.15});
      await testInfo.attach(name+'-diff',{body:PNG.sync.write(diff),contentType:'image/png'});
      expect(pixels/(a.width*a.height),name+' changed pixel fraction').toBeLessThan(.01);
    }
  } finally {await reference.close();}
});
