import {defineConfig,devices} from '@playwright/test';
export default defineConfig({
 testDir:'./qa',testIgnore:['**/perf/**'],timeout:45000,retries:0,workers:2,
 reporter:[['list'],['html',{open:'never'}]],
 use:{baseURL:'http://127.0.0.1:8000',trace:'retain-on-failure',screenshot:'only-on-failure',reducedMotion:'reduce'},
 webServer:{command:'python3 -m http.server 8000 --bind 127.0.0.1',url:'http://127.0.0.1:8000',reuseExistingServer:!process.env.CI},
 projects:[
 {name:'desktop-chromium',use:{...devices['Desktop Chrome'],viewport:{width:1440,height:900}}},
 {name:'iphone-webkit',use:{...devices['iPhone 13']}},
 {name:'ipad-webkit',use:{...devices['iPad Mini']}},
 {name:'android-chromium',use:{...devices['Pixel 7']}}
 ]});
