import {test,expect} from '@playwright/test';

test('isolate requestAnimationFrame and canvas drawing cost',async({page},testInfo)=>{
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  // Test-only instrumentation. Production HTML and game mechanics are unchanged.
  await page.route('http://127.0.0.1:8000/',async route=>{
    const upstream=await route.fetch();
    const html=await upstream.text();
    const before='  function render() {';
    if(!html.includes(before))throw Error('Render instrumentation insertion point missing');
    await route.fulfill({response:upstream,body:html.replace(before,
      before+'\n    if (window.__qaSuspendCanvasDraw) return;')});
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
  await page.evaluate(()=>window.__qaSuspendCanvasDraw=true);
  const noDraw=await sample('game physics running, canvas drawing suppressed');
  await page.evaluate(()=>window.__qaSuspendCanvasDraw=false);
  const resumed=await sample('game full rendering restored');
  const report={project:testInfo.project.name,menu,game,noDraw,resumed,
    note:'Headless CI frame cadence is not real-device FPS. Draw-skip is a test-only instrument.'};
  console.log('FRAME_DIAGNOSTICS '+JSON.stringify(report));
  await testInfo.attach('frame-diagnostics.json',{
    body:Buffer.from(JSON.stringify(report,null,2)),contentType:'application/json'
  });
  for(const phase of [menu,game,noDraw,resumed]){
    expect(phase.frames,phase.label+' should make animation progress').toBeGreaterThan(0);
  }
  expect(errors).toEqual([]);
});
