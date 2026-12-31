import {pathToFileURL} from 'node:url';
import {mkdir} from 'node:fs/promises';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE?pathToFileURL(process.env.PLAYWRIGHT_MODULE).href:'playwright');
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH || undefined});
try {
  const origin=process.env.WONDERFIELD_TEST_URL || 'http://127.0.0.1:5173';
  const page=await browser.newPage({viewport:{width:1260,height:915},reducedMotion:'reduce'});
  page.on('pageerror',e=>console.log(e.message));
  await page.route('**/*', r=>new URL(r.request().url()).origin===origin && r.request().method()==='GET'?r.continue():r.abort());
  await page.goto(origin+'/tests/browser/biomes.html');
  await page.locator('figure').nth(15).waitFor({timeout:15000});
  await page.waitForLoadState('networkidle');
  await mkdir('.vite',{recursive:true});
  await page.screenshot({path:'.vite/v5-biomes.png',fullPage:true});
} finally {await browser.close();}
