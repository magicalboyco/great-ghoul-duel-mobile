import { test, expect } from '@playwright/test';

/**
 * The production game keeps match state inside an IIFE. This test-only
 * route patch exposes a clock shortcut without changing the shipped game.
 * It still lets the real requestAnimationFrame loop run update() and finish().
 */
test.beforeEach(async ({page})=>{
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.route('http://127.0.0.1:8000/',async route=>{
    const response=await route.fetch();
    const original=await response.text();
    const needle='  function finish() {';
    if(!original.includes(needle))
      throw new Error('Match-completion test hook location changed');
    const hook='  window.__qaFinishSoon = () => { if (game && game.phase === "playing") game.remaining = .03; };\n';
    await route.fulfill({response,body:original.replace(needle,hook+needle)});
  });
  await page.route('https://fonts.googleapis.com/**',r=>r.abort());
  await page.route('https://fonts.gstatic.com/**',r=>r.abort());
  await page.goto('/');
  await expect(page.locator('#booCrewGrid .crewCard')).toHaveCount(8);
  // Cross-test errors are independently checked through the Playwright fixture.
  page.__qaErrors=errors;
});
test.afterEach(async({page})=>{expect(page.__qaErrors||[]).toEqual([]);});

async function finishViaRealUpdate(page){
  await page.evaluate(()=>{
    if(typeof window.__qaFinishSoon!=='function')throw Error('Missing test-only round timer hook');
    window.__qaFinishSoon();
  });
  await expect(page.locator('#results')).toHaveClass(/open/,{timeout:10000});
}

test('classic duel completes a match, shows awards, and replays',async({page})=>{
  await expect(page.locator('[data-mode=classic]')).toHaveAttribute('aria-checked','true');
  await page.locator('#startBtn').click();
  await expect(page.locator('#hud')).toBeVisible();
  await finishViaRealUpdate(page);
  await expect(page.locator('#resultHeading')).toContainText(/WIN|RIVALS|DRAW/);
  await expect(page.locator('#myAwardName')).not.toBeEmpty();
  await expect(page.locator('#myStats')).not.toBeEmpty();
  await expect(page.locator('#resultScore span')).toHaveCount(2);
  await page.locator('#againBtn').click();
  await expect(page.locator('#results')).not.toHaveClass(/open/);
  await expect(page.locator('#hud')).toBeVisible();
  await expect(page.locator('#clock')).toContainText('2:');
});

test('four-way haunt reports four scores and can return to the menu',async({page})=>{
  await page.locator('[data-mode=fourway]').click();
  await page.locator('#startBtn').click();
  await finishViaRealUpdate(page);
  await expect(page.locator('#resultHeading')).toContainText('FOUR-WAY HAUNT');
  await expect(page.locator('#resultScore span')).toHaveCount(4);
  await page.locator('#colorBtn').click();
  await expect(page.locator('#menu')).not.toHaveClass(/hidden/);
  await expect(page.locator('#booCrewGrid .crewCard')).toHaveCount(8);
});

test('sound controls work and canvas rendering remains alive',async({page},testInfo)=>{
  await page.locator('#startBtn').click();
  await expect(page.locator('#hud')).toBeVisible();
  const sound=page.locator('#soundToggle');
  await sound.click();
  await expect(sound).toContainText('🔇');
  await sound.click();
  await expect(sound).toContainText('🔊');
  await page.locator('#testSound').click();
  await expect(page.locator('#audioStatus')).not.toContainText('Web Audio unsupported');
  const canvas=await page.locator('#game').evaluate(el=>({
    width:el.width,height:el.height,
    center:[...el.getContext('2d').getImageData(Math.floor(el.width/2),Math.floor(el.height/2),1,1).data]
  }));
  expect(canvas.width).toBeGreaterThan(300);
  expect(canvas.height).toBeGreaterThan(200);
  expect(canvas.center[3]).toBe(255);
  const render=await page.evaluate(async()=>{
    const start=performance.now(),intervals=[];
    let previous=start;
    while(performance.now()-start<1200){
      await new Promise(requestAnimationFrame);
      const current=performance.now();
      intervals.push(current-previous);previous=current;
    }
    return {frames:intervals.length,elapsedMs:performance.now()-start,
      averageFrameMs:intervals.reduce((sum,v)=>sum+v,0)/intervals.length,
      slowFrames:intervals.filter(v=>v>50).length};
  });
  // Emulated WebKit in shared CI may process ~6 frames in 1.2 s.
  // This checks liveness, NOT a physical-device FPS promise. Preserve
  // every measured interval in test artifacts for a separate performance audit.
  await testInfo.attach('render-sample.json',{
    body:Buffer.from(JSON.stringify({canvas,render},null,2)),
    contentType:'application/json'
  });
  expect(render.frames).toBeGreaterThan(2);
  if(render.averageFrameMs>100)
    console.warn('Emulated browser render sample is slow; verify on physical hardware',render);
});
