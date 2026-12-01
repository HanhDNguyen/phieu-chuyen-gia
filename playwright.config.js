import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir:'./tests/e2e',timeout:30000,fullyParallel:false,workers:1,
  use:{baseURL:'http://127.0.0.1:5174/phieu-chuyen-gia/',channel:process.env.CI?undefined:'chrome',viewport:{width:1440,height:1000},trace:'retain-on-failure'},
  webServer:{command:'node node_modules/vite/bin/vite.js --host 127.0.0.1 --port 5174 --strictPort',url:'http://127.0.0.1:5174/phieu-chuyen-gia/',reuseExistingServer:false,env:{VITE_SUBMISSION_URL:'https://collector.example.invalid/exec',VITE_RESPONSE_SHEET_URL:'https://docs.google.com/spreadsheets/d/test-sheet'}},
});
