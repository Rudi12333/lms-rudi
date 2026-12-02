const base = "http://localhost:3000";
const { chromium } = require("playwright");

(async () => {
  const browser = await chromium.launch({
    executablePath:
      "C:/Users/PC-09/AppData/Local/ms-playwright/chromium-1243/chrome-win64/chrome.exe",
  });
  const page = await browser.newPage();
  page.on("response", (r) => console.log("RESP", r.status(), r.url()));
  page.on("pageerror", (e) => console.log("PAGEERROR", e.message));
  await page.goto(base + "/login", { waitUntil: "networkidle" });
  await page.waitForTimeout(1000);
  await page.locator("#email").fill("admin@lms.sch.id");
  await page.locator("#password").fill("password123");
  await page.locator('button[type="submit"]').first().click();
  await page.waitForTimeout(6000);
  console.log("URL AKHIR:", page.url());
  console.log("BODY:", (await page.locator("body").innerText()).slice(0, 400));
  await page.screenshot({ path: "qa-debug-login.png" });
  await browser.close();
})().catch((e) => {
  console.error("GAGAL:", e);
  process.exit(1);
});
