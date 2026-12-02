export default async function run(page, ui) {
  const base = "http://localhost:3000";

  await page.goto(base + "/login", { waitUntil: "domcontentloaded" });
  await page.locator("#email").fill("admin@lms.sch.id");
  await page.locator("#password").fill("password123");
  await page.locator('button[type="submit"]').first().click();
  await page.waitForURL(/dashboard/, { timeout: 20000 });

  await page.goto(base + "/dashboard/admin/kelas/", { waitUntil: "domcontentloaded" });
  await page.waitForSelector("details", { timeout: 20000 });

  const ringkasan = await page.evaluate(() => ({
    totalKelas: document.querySelectorAll("details").length,
    stats: Array.from(document.querySelectorAll(".grid p")).slice(0, 3).map((p) => p.innerText),
    badge: document.querySelector("details summary").innerText.replace(/\n/g, " | "),
  }));

  // Buka pengaturan kelas pertama
  await page.locator("details summary").first().click();
  await page.waitForTimeout(300);

  const panel = await page.evaluate(() => {
    const d = document.querySelector("details");
    return {
      adaFormInfo: !!d.querySelector('input[name="kelasId"]'),
      jumlahSiswaCheckbox: d.querySelectorAll('input[name="siswaIds"]').length,
      jumlahGuruCheckbox: d.querySelectorAll('input[name="guruIds"]').length,
      siswaChecked: d.querySelectorAll('input[name="siswaIds"]:checked').length,
      guruChecked: d.querySelectorAll('input[name="guruIds"]:checked').length,
      namaKelasValue: d.querySelector('input[name="name"]').value,
      waliValue: d.querySelector('select[name="waliKelasId"]').value ? "terisi" : "kosong",
    };
  });

  return { url: page.url(), ringkasan, panel };
}
