export default async function run(page) {
  const base = "http://localhost:3000";

  await page.goto(base + "/login", { waitUntil: "domcontentloaded" });
  await page.waitForSelector("#pilih-tingkat", { timeout: 20000 });

  const sebelum = await page.evaluate(() => ({
    tingkat: Array.from(document.querySelectorAll("#pilih-tingkat option")).map((o) => o.textContent),
    jurusanAwal: Array.from(document.querySelectorAll("#pilih-jurusan option")).map((o) => o.textContent),
    kelasDitampilkan: Array.from(document.querySelectorAll("#pilih-tingkat")).length,
    judulKelas: Array.from(document.querySelectorAll("li")).map((l) => l.innerText.split("\n")[0]).filter((t) => /\b(X|XI|XII)\b/.test(t)),
  }));

  // Pilih tingkat XI
  await page.selectOption("#pilih-tingkat", "XI");
  await page.waitForTimeout(200);
  const setelahTingkat = await page.evaluate(() => ({
    jurusan: Array.from(document.querySelectorAll("#pilih-jurusan option")).map((o) => o.textContent),
    kelas: Array.from(document.querySelectorAll("li"))
      .map((l) => l.innerText.split("\n")[0])
      .filter((t) => /\b(XI)\b/.test(t)),
  }));

  // Pilih jurusan TJKT
  await page.selectOption("#pilih-jurusan", "TJKT");
  await page.waitForTimeout(200);
  const setelahJurusan = await page.evaluate(() => ({
    kelas: Array.from(document.querySelectorAll("li"))
      .map((l) => l.innerText.split("\n")[0])
      .filter((t) => /\b(XI)\b/.test(t)),
    adaKelasTJKT: document.body.innerText.includes("XI TJKT 1"),
    adaKelasMPLB: document.body.innerText.includes("XI MPLB 1"),
  }));

  // Klik salah satu siswa kelas itu
  const tombol = page.locator("li", { hasText: "XI TJKT 1" }).locator("button").first();
  const namaSiswa = await tombol.innerText();
  await tombol.click();
  await page.waitForTimeout(200);
  const terisi = await page.evaluate(() => ({
    email: document.querySelector("#email").value,
    password: document.querySelector("#password").value.length > 0,
  }));

  return { sebelum, setelahTingkat, setelahJurusan, namaSiswa, terisi };
}
