const HARI = 86_400_000;
const iso = (t: number) => new Date(t).toISOString().slice(0, 10);

// Periode berjalan dari tanggal gajian sampai sehari sebelum gajian berikutnya
export function periodeAktif(tanggalMulai: number) {
  const hariIni = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" });
  const [y, m, d] = hariIni.split("-").map(Number);
  const bulan = m - 1 - (d < tanggalMulai ? 1 : 0);
  const awal = Date.UTC(y, bulan, tanggalMulai);
  const berikut = Date.UTC(y, bulan + 1, tanggalMulai);
  const awalLalu = Date.UTC(y, bulan - 1, tanggalMulai);
  const hariKe = (Date.parse(hariIni) - awal) / HARI + 1;

  return {
    awal: iso(awal),
    akhir: iso(berikut - HARI),
    awalLalu: iso(awalLalu),
    // rentang pembanding: jumlah hari yang sama di periode lalu
    batasLalu: iso(Math.min(awalLalu + (hariKe - 1) * HARI, awal - HARI)),
    hariKe,
    totalHari: (berikut - awal) / HARI,
  };
}