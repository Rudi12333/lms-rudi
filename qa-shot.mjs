export default async function run(page) {
  const hasil = {};
  const base = "http://localhost:3000";

  // Login siswa via portal siswa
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
  await page.screenshot({ path: "qa-shot-siswa.png", fullPage: false });

  // Halaman tugas siswa
  await page.goto(base + "/dashboard/siswa/tugas", {
    waitUntil: "domcontentloaded",
  });
  await page.waitForTimeout(800);
  hasil.tugas = "ok";
  await page.screenshot({ path: "qa-shot-tugas.png" });

  // Admin kelas
  await page.context().clearCookies();
  await page.goto(base + "/login", { waitUntil: "domcontentloaded" });
  await page.locator("#email").fill("admin@lms.sch.id");
  await page.locator("#password").fill("password123");
  await page.locator('button[type="submit"]').first().click();
  await page.waitForURL(/dashboard/, { timeout: 30000 });
  await page.goto(base + "/dashboard/admin/kelas", {
    waitUntil: "domcontentloaded",
  });
  await page.waitForSelector("details", { timeout: 30000 });
  hasil.admin = "ok";
  await page.screenshot({ path: "qa-shot-admin.png", fullPage: false });

  // Portal siswa (dropdown)
  await page.context().clearCookies();
  await page.goto(base + "/login/siswa", { waitUntil: "domcontentloaded" });
  await page.waitForSelector("#pilih-kelas", { timeout: 30000 });
  await page.selectOption("#pilih-kelas", { index: 1 });
  await page.waitForTimeout(300);
  await page.screenshot({ path: "qa-shot-portalsiswa.png" });

  return hasil;
}
