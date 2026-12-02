export default async function run(page) {
  const base = "http://localhost:3000";
  const hasil = {};

  await page.goto(base + "/login", { waitUntil: "domcontentloaded" });
  await page.locator("#email").fill("admin@lms.sch.id");
  await page.locator("#password").fill("password123");
  await page.locator('button[type="submit"]').first().click();
  await page.waitForURL(/dashboard/, { timeout: 60000 });
  await page.waitForLoadState("domcontentloaded");

  await page.goto(base + "/dashboard/admin/kelas/", {
    waitUntil: "domcontentloaded",
  });
  await page.waitForSelector("details");
  await page.locator("details summary").first().click();
  await page.waitForTimeout(300);

  // Centang guru pertama pada panel kelas pertama, lalu simpan
  const d = page.locator("details").first();
  await d.locator('input[name="guruIds"]').first().check();
  await d
    .locator('form:has(input[name="guruIds"]) button[type="submit"]')
    .click();
  await page.waitForLoadState("domcontentloaded");
  await page.waitForTimeout(500);

  hasil.setelahSimpanGuru = await page.evaluate(() => {
    const dd = document.querySelector("details");
    return {
      url: location.search,
      flash:
        document.querySelector(".rounded-lg.bg-emerald-50, .bg-emerald-50")
          ?.innerText ?? null,
      ringkasan: dd.querySelector("summary").innerText.replace(/\n+/g, " | "),
      guruChecked: dd.querySelectorAll('input[name="guruIds"]:checked').length,
    };
  });

  // Now kelas kedua: hapus semua siswa (un centang), simpan
  await page.locator("details summary").nth(1).click();
  await page.waitForTimeout(300);
  const d2 = page.locator("details").nth(1);
  for (const cb of await d2
    .locator('input[name="siswaIds"]:checked')
    .all()) {
    await cb.click();
  }
  await d2
    .locator('form:has(input[name="siswaIds"]) button[type="submit"]')
    .click();
  await page.waitForLoadState("domcontentloaded");
  await page.waitForTimeout(500);

  hasil.setelahKosongkanSiswa = await page.evaluate(() => {
    const dds = Array.from(document.querySelectorAll("details"));
    return {
      flash: document.querySelector(".bg-emerald-50")?.innerText ?? null,
      ringkasanKelasKedua: dds[1]
        .querySelector("summary")
        .innerText.replace(/\n+/g, " | "),
      siswaChecked: dds[1].querySelectorAll('input[name="siswaIds"]:checked')
        .length,
    };
  });

  return hasil;
}
