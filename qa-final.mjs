export default async function run(page) {
  const base = "http://localhost:3000";
  const hasil = {};

  // 1. Siswa dari XI TJKT login lewat portal siswa
  await page.goto(base + "/login/siswa", { waitUntil: "domcontentloaded" });
  await page.waitForSelector("#pilih-kelas");
  await page.selectOption("#pilih-kelas", { label: "XI MPLB 1 - MPLB" });
  await page.waitForTimeout(200);
  await page
    .locator("div.rounded-lg button[type=button]")
    .first()
    .click();
  await page.locator('button[type="submit"]').first().click();
  await page.waitForURL(/dashboard/, { timeout: 20000 });
  hasil.siswaUrl = page.url();
  hasil.siswaDashboard = (await page.locator("main").innerText()).slice(0, 220);

  // 2. Admin: buka pengaturan kelas dan cek field jurusan terisi
  await page.context().clearCookies();
  await page.goto(base + "/login", { waitUntil: "domcontentloaded" });
  await page.locator("#email").fill("admin@lms.sch.id");
  await page.locator("#password").fill("password123");
  await page.locator('button[type="submit"]').first().click();
  await page.waitForURL(/dashboard/, { timeout: 20000 });

  await page.goto(base + "/dashboard/admin/kelas/", {
    waitUntil: "domcontentloaded",
  });
  await page.waitForSelector("details");
  await page.locator("details summary").first().click();
  await page.waitForTimeout(300);
  hasil.adminKelas = await page.evaluate(() => {
    const d = document.querySelector("details");
    return {
      nama: d.querySelector('input[name="name"]').value,
      tingkat: d.querySelector('input[name="tingkat"]').value,
      jurusan: d.querySelector('input[name="jurusan"]').value,
      siswaChecked: d.querySelectorAll('input[name="siswaIds"]:checked').length,
      guruChecked: d.querySelectorAll('input[name="guruIds"]:checked').length,
      ringkasan: d.querySelector("summary").innerText.replace(/\n+/g, " | "),
    };
  });

  // 3. Kurikulum: tabel kelas memuat kolom jurusan
  await page.goto(base + "/dashboard/kurikulum/kelas/", {
    waitUntil: "domcontentloaded",
  });
  await page.waitForSelector("table");
  hasil.kurikulum = await page.evaluate(() => {
    const th = Array.from(document.querySelectorAll("th")).map(
      (t) => t.innerText,
    );
    const baris = Array.from(document.querySelectorAll("tbody tr")).map((r) =>
      Array.from(r.querySelectorAll("td"))
        .slice(0, 3)
        .map((c) => c.innerText)
        .join(" / "),
    );
    return { th, baris };
  });

  return hasil;
}
