import Link from "next/link";
import type { RowDataPacket } from "mysql2";
import BagianGrafik from "@/components/BagianGrafik";
import PenggarisHari from "@/components/PenggarisHari";
import { db } from "@/lib/db";
import { periodeAktif } from "@/lib/periode";
import { requireUserId } from "@/lib/session";

const bukanTabungan = "wallet_id NOT IN (SELECT id FROM wallets WHERE is_savings = 1)";
const rupiah = (n: number) => (n < 0 ? "−" : "") + "Rp" + Math.abs(Math.round(n)).toLocaleString("id-ID");
const tanggal = (s: string) =>
  new Date(s).toLocaleDateString("id-ID", { day: "numeric", month: "short", timeZone: "UTC" });
const banding = (kini: number, lalu: number) => {
  if (!lalu) return "Belum ada data periode lalu";
  const persen = Math.round(((kini - lalu) / lalu) * 100);
  return `${persen > 0 ? "+" : ""}${persen}% dari periode lalu`;
};

export default async function Overview() {
  const userId = await requireUserId();
  const [users] = await db.execute<RowDataPacket[]>(
    "SELECT monthly_budget_limit AS limitBudget, cycle_start_day AS mulai FROM users WHERE id = ?", [userId]);
  const limit = Number(users[0].limitBudget);
  const p = periodeAktif(users[0].mulai);

  const [[t]] = await db.execute<RowDataPacket[]>(
    `SELECT
       SUM(IF(type='expense' AND date BETWEEN ? AND ?, amount, 0)) AS keluar,
       SUM(IF(type='income'  AND date BETWEEN ? AND ?, amount, 0)) AS masuk,
       SUM(IF(type='expense' AND date BETWEEN ? AND ?, amount, 0)) AS keluarLalu,
       SUM(IF(type='income'  AND date BETWEEN ? AND ?, amount, 0)) AS masukLalu
     FROM transactions WHERE user_id = ? AND ${bukanTabungan}`,
    [p.awal, p.akhir, p.awal, p.akhir, p.awalLalu, p.batasLalu, p.awalLalu, p.batasLalu, userId]);

  const [top] = await db.execute<RowDataPacket[]>(
    `SELECT c.name, SUM(t.amount) AS total FROM transactions t
     JOIN categories c ON c.id = t.category_id
     WHERE t.user_id = ? AND t.type = 'expense' AND t.date BETWEEN ? AND ? AND ${bukanTabungan}
     GROUP BY c.id, c.name ORDER BY total DESC LIMIT 1`,
    [userId, p.awal, p.akhir]);

  const keluar = Number(t.keluar ?? 0);
  const masuk = Number(t.masuk ?? 0);
  const sisa = limit - keluar;
  const sisaHari = p.totalHari - p.hariKe + 1;
  const rasio = keluar / limit;
  const status =
    rasio >= 1 ? { teks: "Melebihi limit", warna: "bg-red-50 text-red-700" }
    : rasio >= 0.75 ? { teks: "Hampir limit", warna: "bg-amber-50 text-amber-800" }
    : { teks: "Aman", warna: "bg-emerald-50 text-emerald-800" };

  const kartu = [
    { judul: "Pengeluaran", nilai: rupiah(keluar), info: banding(keluar, Number(t.keluarLalu)), utama: true },
    { judul: "Pemasukan", nilai: rupiah(masuk), info: banding(masuk, Number(t.masukLalu)) },
    { judul: "Rata-rata harian", nilai: rupiah(keluar / p.hariKe), info: `Selama ${p.hariKe} hari` },
    { judul: "Kategori terbesar", nilai: top[0]?.name ?? "Belum ada", info: rupiah(Number(top[0]?.total ?? 0)) },
  ];

  return (
    <div className="max-w-5xl">
      <h1 className="text-2xl font-semibold">{tanggal(p.awal)} – {tanggal(p.akhir)}</h1>

      <div className="mt-6 grid gap-4 lg:grid-cols-5">
        <section className="rounded-2xl border border-line bg-surface p-6 lg:col-span-3">
          <div className="flex items-center justify-between">
            <p className="text-muted">Sisa budget</p>
            <span className={`rounded-full px-3 py-1 text-sm font-medium ${status.warna}`}>{status.teks}</span>
          </div>
          <p className="mt-2 text-5xl font-semibold">{rupiah(sisa)}</p>
          <p className="mt-2 text-muted">
            {sisa > 0 ? `${rupiah(Math.floor(sisa / sisaHari))} per hari untuk ${sisaHari} hari lagi` : "Budget periode ini sudah habis"}
          </p>
          <div className="mt-6">
            <PenggarisHari totalHari={p.totalHari} hariKe={p.hariKe} terpakai={rasio} />
          </div>
          <p className="mt-3 text-sm text-muted">{rupiah(keluar)} terpakai dari {rupiah(limit)}</p>
          <Link href="/transaksi" className="mt-6 inline-block rounded-full bg-accent px-6 py-3 font-semibold">
            Tambah transaksi
          </Link>
        </section>

        <div className="grid grid-cols-2 gap-4 lg:col-span-2">
          {kartu.map((k) => (
            <section key={k.judul} className={`rounded-2xl border p-4 ${k.utama ? "border-accent bg-accent" : "border-line bg-surface"}`}>
              <p className="text-sm">{k.judul}</p>
              <p className="mt-3 text-xl font-semibold">{k.nilai}</p>
              <p className="mt-1 text-sm">{k.info}</p>
            </section>
          ))}
        </div>
      </div>

      <BagianGrafik userId={userId} awal={p.awal} akhir={p.akhir} />
    </div>
  );
}