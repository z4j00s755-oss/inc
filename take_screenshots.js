const puppeteer = require('puppeteer');
const path = require('path');
const fs = require('fs');

const BASE = 'C:/Users/aa/Desktop/sy6';
const DIAGRAMS = `${BASE}/diagrams`;
const IMAGES = `${BASE}/report_images`;
fs.mkdirSync(IMAGES, { recursive: true });

// Helper to take a screenshot
async function screenshot(page, url, outputFile, clip = null) {
  await page.goto(url, { waitUntil: 'networkidle0', timeout: 15000 });
  const opts = { path: outputFile, type: 'png' };
  if (clip) {
    opts.clip = clip;
    // Set viewport larger than clip
    await page.setViewport({ width: Math.max(clip.width + 80, 1000), height: Math.max(clip.height + 80, 800) });
  }
  await page.screenshot(opts);
  console.log(`  ✅ ${path.basename(outputFile)}`);
}

async function main() {
  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  try {
    // ===== 1. Diagrams =====
    console.log('\n📐 Generating diagram images...');
    const page = await browser.newPage();

    await screenshot(page, `file:///${DIAGRAMS}/usecase.html`, `${IMAGES}/fig3-1-usecase.png`);
    await screenshot(page, `file:///${DIAGRAMS}/dataflow.html`, `${IMAGES}/fig3-2-dataflow.png`);
    await screenshot(page, `file:///${DIAGRAMS}/architecture.html`, `${IMAGES}/fig4-1-architecture.png`);
    await screenshot(page, `file:///${DIAGRAMS}/flowchart.html`, `${IMAGES}/fig4-2-flowchart.png`);
    await screenshot(page, `file:///${DIAGRAMS}/er.html`, `${IMAGES}/fig4-3-er.png`);
    await page.close();

    // ===== 2. App page screenshots =====
    console.log('\n📱 Capturing app screenshots...');

    // Login first
    const appPage = await browser.newPage();
    await appPage.setViewport({ width: 1280, height: 800 });
    await appPage.goto('http://localhost:8080/user/toLogin', { waitUntil: 'networkidle0' });
    await appPage.type('input[name="name"]', 'admin');
    await appPage.type('input[name="password"]', '123456');
    await Promise.all([
      appPage.click('button[type="submit"]'),
      appPage.waitForNavigation({ waitUntil: 'networkidle0' }),
    ]);
    console.log('  Logged in as admin');

    // Login page (capture before login)
    const loginPage = await browser.newPage();
    await loginPage.setViewport({ width: 1280, height: 800 });
    await loginPage.goto('http://localhost:8080/user/toLogin', { waitUntil: 'networkidle0' });
    await loginPage.screenshot({ path: `${IMAGES}/fig5-1-login.png`, type: 'png' });
    console.log('  ✅ fig5-1-login.png');
    await loginPage.close();

    // Dashboard
    await appPage.goto('http://localhost:8080/user/dashboard', { waitUntil: 'networkidle0' });
    await appPage.screenshot({ path: `${IMAGES}/fig5-2-dashboard.png`, type: 'png' });
    console.log('  ✅ fig5-2-dashboard.png');

    // Dept list
    await appPage.goto('http://localhost:8080/dept/list', { waitUntil: 'networkidle0' });
    await appPage.screenshot({ path: `${IMAGES}/fig5-3-dept-list.png`, type: 'png' });
    console.log('  ✅ fig5-3-dept-list.png');

    // Dept add
    await appPage.goto('http://localhost:8080/dept/toAdd', { waitUntil: 'networkidle0' });
    await appPage.screenshot({ path: `${IMAGES}/fig5-4-dept-add.png`, type: 'png' });
    console.log('  ✅ fig5-4-dept-add.png');

    // Doctor list
    await appPage.goto('http://localhost:8080/doctor/list', { waitUntil: 'networkidle0' });
    await appPage.screenshot({ path: `${IMAGES}/fig5-5-doctor-list.png`, type: 'png' });
    console.log('  ✅ fig5-5-doctor-list.png');

    // Doctor add
    await appPage.goto('http://localhost:8080/doctor/toAdd', { waitUntil: 'networkidle0' });
    await appPage.screenshot({ path: `${IMAGES}/fig5-6-doctor-add.png`, type: 'png' });
    console.log('  ✅ fig5-6-doctor-add.png');

    // Reg list
    await appPage.goto('http://localhost:8080/reg/list', { waitUntil: 'networkidle0' });
    await appPage.screenshot({ path: `${IMAGES}/fig5-7-reg-list.png`, type: 'png' });
    console.log('  ✅ fig5-7-reg-list.png');

    // Reg add
    await appPage.goto('http://localhost:8080/reg/toAdd', { waitUntil: 'networkidle0' });
    await appPage.screenshot({ path: `${IMAGES}/fig5-8-reg-add.png`, type: 'png' });
    console.log('  ✅ fig5-8-reg-add.png');

    // Reg edit (status flow)
    await appPage.goto('http://localhost:8080/reg/toEdit/5', { waitUntil: 'networkidle0' });
    await appPage.screenshot({ path: `${IMAGES}/fig5-9-reg-edit.png`, type: 'png' });
    console.log('  ✅ fig5-9-reg-edit.png');

    // Report page
    await appPage.goto('http://localhost:8080/report/page', { waitUntil: 'networkidle0' });
    await new Promise(r => setTimeout(r, 2000)); // Wait for ECharts
    await appPage.screenshot({ path: `${IMAGES}/fig5-10-report.png`, type: 'png' });
    console.log('  ✅ fig5-10-report.png');

    // User list
    await appPage.goto('http://localhost:8080/user/list', { waitUntil: 'networkidle0' });
    await appPage.screenshot({ path: `${IMAGES}/fig5-12-user-list.png`, type: 'png' });
    console.log('  ✅ fig5-12-user-list.png');

    await appPage.close();

    console.log(`\n🎉 All images saved to: ${IMAGES}/`);
    const files = fs.readdirSync(IMAGES).filter(f => f.endsWith('.png'));
    files.forEach(f => {
      const stat = fs.statSync(`${IMAGES}/${f}`);
      console.log(`  ${f} (${(stat.size/1024).toFixed(1)} KB)`);
    });

  } finally {
    await browser.close();
  }
}

main().catch(err => { console.error(err); process.exit(1); });
