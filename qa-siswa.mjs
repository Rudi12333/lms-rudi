export default async function run(page) {
  const base = "http://localhost:3000";
  const hasil = {};

  // Siswa login lewat portal siswa: pilih kelas, klik nama siswa
  await page.goto(base + "/login/siswa", { waitUntil: "domcontentloaded" });
  await page.waitForSelector("#pilih-kelas", { timeout: 30000 });
  const opsi = await page
    .$$eval("#pilih-kelas option", (os) =>
      os.map((o) => ({ value: o.value, text: o.textContent })),
    )
    .then((os) => os.filter((o) => o.value));
  hasil.kelasTersedia = opsi.map((o) => o.text);

  for (const o of opsi) {
    await page.selectOption("#pilih-kelas", o.value);
    await page.waitForTimeout(150);
    hasil[`jumlahSiswa_${o.text}`] = await page.$$eval(
      "div.rounded-lg button[type=button]",
      (bs) => bs.length,
    );
  }

  // Klik siswa pertama -> email & password terisi -> submit
  const tombolSiswa = page
    .locator("div.rounded-lg button[type=button]")
    .first();
  const nama = await tombolSiswa.innerText();
  await tombolSiswa.click();
  hasil.emailTerisi = await page.locator("input#email").inputValue();
  hasil.passwordTerisi =
    (await page.locator("input#password").inputValue()).length > 0;

  await page.locator('button[type="submit"]').first().click();
  await page.waitForURL(/dashboard/, { timeout: 30000 });
  hasil.urlSetelahLogin = page.url();
  hasil.dashboard = (await page.locator("main").innerText()).slice(0, 300);
  hasil.siswaYangDipilih = nama;

  return hasil;
}
