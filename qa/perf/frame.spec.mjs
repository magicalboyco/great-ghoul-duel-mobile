import {test,expect} from '@playwright/test';

test('isolate requestAnimationFrame and canvas drawing cost',async({page},testInfo)=>{
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  // Test-only instrumentation. Production HTML and game mechanics are unchanged.
  await page.route('http://127.0.0.1:8000/',async route=>{
    const upstream=await route.fetch();
    const html=await upstream.text();
    const before='  function render() {';
    const environment='    drawEnvironment();';
    const flames='    for (const flame of game.flames) drawFlame(flame.x, flame.y, -1, flame.phase);';
    if(!html.includes(before)||!html.includes(environment)||!html.includes(flames))
      throw Error('Render profiling instrumentation insertion point missing');
    const instrumented=html.replace(before,before+'\n    if (window.__qaSuspendCanvasDraw) return;')
      .replace(environment,'    if (!window.__qaSkipEnvironment) drawEnvironment();')
      .replace(flames,'    if (!window.__qaSkipFlames) for (const flame of game.flames) drawFlame(flame.x, flame.y, -1, flame.phase);');
    await route.fulfill({response:upstream,body:instrumented});
  });
  await page.route('https://fonts.googleapis.com/**',r=>r.abort());
  await page.route('https://fonts.gstatic.com/**',r=>r.abort());
  await page.goto('/');
  await expect(page.locator('#booCrewGrid .crewCard')).toHaveCount(8);

  async function sample(label,durationMs=1500){
    return page.evaluate(async({label,durationMs})=>{
      const t0=performance.now(),gaps=[];let last=t0,settled=false;
      const canvas=document.querySelector('#game');
      return new Promise(resolve=>{
        const timeout=setTimeout(()=>finish(),durationMs+2000);
        function finish(){
          if(settled)return;settled=true;clearTimeout(timeout);
          const elapsed=performance.now()-t0;
          const sorted=gaps.slice().sort((a,b)=>a-b);
          const pct=p=>sorted.length?sorted[Math.min(sorted.length-1,Math.floor(sorted.length*p))]:null;
          resolve({label,frames:gaps.length,elapsedMs:+elapsed.toFixed(1),
            sampleFps:+(gaps.length*1000/Math.max(1,elapsed)).toFixed(1),
            p50GapMs:pct(.5),p95GapMs:pct(.95),maxGapMs:sorted.at(-1)||null,
            visibility:document.visibilityState,devicePixelRatio:window.devicePixelRatio,
            canvasPx:canvas.width*canvas.height,windowPx:window.innerWidth*window.innerHeight,
            userAgent:navigator.userAgent});
        }
        function tick(now){
          gaps.push(now-last);last=now;
          if(performance.now()-t0>=durationMs)finish();
          else requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
      });
    },{label,durationMs});
  }

  const menu=await sample('menu (game canvas idle)');
  await page.locator('#startBtn').click();
  await expect(page.locator('#hud')).toBeVisible();
  await page.waitForTimeout(700); // let the game renderer warm up
  const game=await sample('game full canvas rendering');
  await page.evaluate(()=>window.__qaSkipFlames=true);
  const noFlames=await sample('game with only free spirit flame drawing disabled');
  await page.evaluate(()=>{window.__qaSkipFlames=false;window.__qaSkipEnvironment=true});
  const noEnvironment=await sample('game with environment drawing disabled');
  await page.evaluate(()=>{window.__qaSkipEnvironment=false;window.__qaSuspendCanvasDraw=true});
  const noDraw=await sample('game physics running, canvas drawing suppressed');
  await page.evaluate(()=>window.__qaSuspendCanvasDraw=false);
  const resumed=await sample('game full rendering restored');
  const report={project:testInfo.project.name,menu,game,noFlames,noEnvironment,noDraw,resumed,
    note:'Headless CI frame cadence is not real-device FPS. Draw-skip is a test-only instrument.'};
  console.log('FRAME_DIAGNOSTICS '+JSON.stringify(report));
  await testInfo.attach('frame-diagnostics.json',{
    body:Buffer.from(JSON.stringify(report,null,2)),contentType:'application/json'
  });
  for(const phase of [menu,game,noFlames,noEnvironment,noDraw,resumed]){
    expect(phase.frames,phase.label+' should make animation progress').toBeGreaterThan(0);
  }
  expect(errors).toEqual([]);
});
