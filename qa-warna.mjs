export default async function run(page) {
  const base = "http://localhost:3000";
  const hasil = {};

  // 1. Halaman login siswa — cek warna dropdown pemilihan kelas
  await page.goto(base + "/login/siswa", { waitUntil: "domcontentloaded" });
  await page.waitForSelector("#pilih-kelas", { timeout: 30000 });
  hasil.selectKelas = await page.$eval("#pilih-kelas", (el) => {
    const cs = getComputedStyle(el);
    return {
      background: cs.backgroundColor,
      color: cs.color,
      scheme: cs.colorScheme,
    };
  });
  hasil.optionPertama = await page.$eval("#pilih-kelas option", (el) => {
    const cs = getComputedStyle(el);
    return { background: cs.backgroundColor, color: cs.color };
  });

  // Login siswa pertama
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

  // 2. Dashboard siswa — cek tema gelap
  hasil.siswaBody = await page.evaluate(() => {
    const main = document.querySelector("main");
    const kartu = document.querySelector("section");
    return {
      url: location.pathname,
      bodyBg: getComputedStyle(document.body).backgroundColor,
      bodyColor: getComputedStyle(document.body).color,
      mainColor: main ? getComputedStyle(main).color : null,
      kartuBg: kartu ? getComputedStyle(kartu).backgroundColor : null,
      kartuColor: kartu ? getComputedStyle(kartu).color : null,
    };
  });

  // 3. Dashboard admin — login lagi dan cek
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

  hasil.adminKelas = await page.evaluate(() => {
    const aside = document.querySelector("aside");
    const h1 = document.querySelector("h1");
    const input = document.querySelector("input[name='jurusan']");
    return {
      asideBg: aside ? getComputedStyle(aside).backgroundColor : null,
      h1Color: h1 ? getComputedStyle(h1).color : null,
      inputJurusan: (() => {
        if (!input) return null;
        const cs = getComputedStyle(input);
        return { bg: cs.backgroundColor, color: cs.color };
      })(),
    };
  });

  return hasil;
}
