import {defineConfig,devices} from '@playwright/test';
export default defineConfig({
  testDir:'.',testMatch:'frame.spec.mjs',timeout:60000,
  workers:1,retries:0,
  reporter:[['list'],['html',{open:'never',outputFolder:'perf-report'}]],
  outputDir:'perf-results',
  use:{baseURL:'http://127.0.0.1:8000',reducedMotion:'reduce',trace:'retain-on-failure'},
  webServer:{
    cwd:process.cwd(), // Serve the repository root, not qa/perf/
    command:'python3 -m http.server 8000 --bind 127.0.0.1',
    url:'http://127.0.0.1:8000',
    reuseExistingServer:!process.env.CI
  },
  projects:[
    {name:'iphone-webkit-isolated',use:{...devices['iPhone 13']}},
    {name:'ipad-webkit-isolated',use:{...devices['iPad Mini']}},
    {name:'desktop-chromium-control',use:{...devices['Desktop Chrome'],viewport:{width:1440,height:900}}}
  ]
});
