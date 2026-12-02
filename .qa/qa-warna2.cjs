const base = "http://localhost:3000";
const { chromium } = require("playwright");

(async () => {
  const browser = await chromium.launch({ channel: undefined, executablePath: "C:/Users/PC-09/AppData/Local/ms-playwright/chromium-1243/chrome-win64/chrome.exe" });
  const page = await browser.newPage();
  const hasil = {};

  // Admin
  await page.goto(base + "/login", { waitUntil: "networkidle" });
  await page.waitForTimeout(800);
  await page.locator("#email").fill("admin@lms.sch.id");
  await page.locator("#password").fill("password123");
  await page.locator('button[type="submit"]').first().click();
  await page.waitForURL(/dashboard/, { timeout: 30000 });
  hasil.admin = page.url().replace(base, "");
  const halAdmin = [
    "/dashboard/admin/pengguna",
    "/dashboard/admin/kelas",
    "/dashboard/admin/mapel",
    "/dashboard/admin/jadwal",
    "/dashboard/admin/pengumuman",
  ];
  hasil.adminHalaman = [];
  for (const p of halAdmin) {
    const resp = await page.goto(base + p, {
      waitUntil: "domcontentloaded",
      timeout: 30000,
    });
    hasil.adminHalaman.push(p + " -> " + resp.status());
  }
  await page.goto(base + "/dashboard/admin", { waitUntil: "networkidle" });
  await page.screenshot({ path: "qa-warna-admin.png", fullPage: true });

  // Guru
  await page.context().clearCookies();
  await page.goto(base + "/login", { waitUntil: "networkidle" });
  await page.waitForTimeout(800);
  await page.locator("#email").fill("budi@lms.sch.id");
  await page.locator("#password").fill("password123");
  await page.locator('button[type="submit"]').first().click();
  await page.waitForURL(/dashboard/, { timeout: 20000 });
  hasil.guru = page.url().replace(base, "");
  for (const p of [
    "/dashboard/guru/tugas",
    "/dashboard/guru/nilai",
    "/dashboard/guru/jadwal",
    "/dashboard/guru/siswa",
    "/dashboard/guru/pengumuman",
  ]) {
    const resp = await page.goto(base + p, {
      waitUntil: "domcontentloaded",
      timeout: 30000,
    });
    hasil.guruHalaman = (hasil.guruHalaman || []).concat(
      p + " -> " + resp.status(),
    );
  }
  await page.goto(base + "/dashboard/guru", { waitUntil: "networkidle" });
  await page.screenshot({ path: "qa-warna-guru.png", fullPage: true });

  // Siswa via portal siswa
  await page.context().clearCookies();
  await page.goto(base + "/login/siswa", { waitUntil: "domcontentloaded" });
  await page.waitForSelector("#pilih-kelas", { timeout: 30000 });
  await page.selectOption(
    "#pilih-kelas",
    (
      await page.$$eval("#pilih-kelas option", (os) => os.map((o) => o.value))
    ).filter(Boolean)[0],
  );
  await page.waitForTimeout(200);
  await page.locator("div.rounded-lg button[type=button]").first().click();
  await page.locator('button[type="submit"]').first().click();
  await page.waitForURL(/dashboard/, { timeout: 30000 });
  hasil.siswa = page.url().replace(base, "");
  for (const p of [
    "/dashboard/siswa/tugas",
    "/dashboard/siswa/nilai",
    "/dashboard/siswa/jadwal",
    "/dashboard/siswa/pengumuman",
  ]) {
    const resp = await page.goto(base + p, {
      waitUntil: "domcontentloaded",
      timeout: 30000,
    });
    hasil.siswaHalaman = (hasil.siswaHalaman || []).concat(
      p + " -> " + resp.status(),
    );
  }
  await page.goto(base + "/dashboard/siswa", { waitUntil: "networkidle" });
  await page.screenshot({ path: "qa-warna-siswa.png", fullPage: true });

  // Login & landing publik
  await page.context().clearCookies();
  await page.goto(base + "/login", { waitUntil: "networkidle" });
  await page.screenshot({ path: "qa-warna-login.png", fullPage: true });
  await page.goto(base + "/", { waitUntil: "networkidle" });
  await page.screenshot({ path: "qa-warna-landing.png" });

  console.log(JSON.stringify(hasil, null, 2));
  await browser.close();
})().catch((e) => {
  console.error("GAGAL:", e);
  process.exit(1);
});
