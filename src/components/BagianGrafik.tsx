import type { RowDataPacket } from "mysql2";
import { db } from "@/lib/db";
import { DonutKategori, GrafikHarian } from "./Grafik";

export default async function BagianGrafik({ userId, awal, akhir }: { userId: number; awal: string; akhir: string }) {
  const filter = "t.user_id = ? AND t.type = 'expense' AND t.date BETWEEN ? AND ? AND wallet_id NOT IN (SELECT id FROM wallets WHERE is_savings = 1)";
  const [perHari] = await db.execute<RowDataPacket[]>(
    `SELECT t.date, SUM(t.amount) AS total, COUNT(*) AS jumlah
     FROM transactions t WHERE ${filter} GROUP BY t.date`, [userId, awal, akhir]);
  const [perKategori] = await db.execute<RowDataPacket[]>(
    `SELECT COALESCE(c.name, 'Tanpa kategori') AS name, COALESCE(c.color, '#A1A1AA') AS fill, SUM(t.amount) AS value
     FROM transactions t LEFT JOIN categories c ON c.id = t.category_id
     WHERE ${filter} GROUP BY c.id, c.name, c.color ORDER BY value DESC`, [userId, awal, akhir]);

  // isi semua tanggal dalam periode, termasuk yang tanpa pengeluaran
  const tertinggi = Math.max(0, ...perHari.map((r) => Number(r.total)));
  const harian = [];
  for (let w = Date.parse(awal); w <= Date.parse(akhir); w += 86_400_000) {
    const tanggal = new Date(w).toISOString().slice(0, 10);
    const r = perHari.find((x) => x.date === tanggal);
    const total = Number(r?.total ?? 0);
    harian.push({
      tgl: String(Number(tanggal.slice(8))),
      total,
      jumlah: Number(r?.jumlah ?? 0),
      fill: total === tertinggi ? "#FF6B2C" : "#CFCBC1",
    });
  }

  const kategori = perKategori.map((k) => ({ name: String(k.name), fill: String(k.fill), value: Number(k.value) }));
  const jumlah = kategori.reduce((a, k) => a + k.value, 0);
  const kartu = "rounded-2xl border border-line bg-surface p-6";

  return (
    <div className="mt-4 grid gap-4 lg:grid-cols-5">
      <section className={`${kartu} min-w-0 lg:col-span-3`}>
        <h2 className="mb-4 font-semibold">Pengeluaran harian</h2>
        <GrafikHarian data={harian} />
      </section>
      <section className={`${kartu} min-w-0 lg:col-span-2`}>
        <h2 className="font-semibold">Per kategori</h2>
        {jumlah === 0 ? (
          <p className="mt-4 text-muted">Belum ada pengeluaran di periode ini</p>
        ) : (
          <>
            <DonutKategori data={kategori} />
            <p className="mb-4 text-center font-semibold">Total Rp{jumlah.toLocaleString("id-ID")}</p>
            <ul className="space-y-2 text-sm">
              {kategori.map((k) => (
                <li key={k.name} className="flex items-center gap-2">
                  <span className="size-3 rounded-full" style={{ background: k.fill }} />
                  <span className="mr-auto">{k.name}</span>
                  <span>Rp{k.value.toLocaleString("id-ID")}</span>
                  <span className="w-10 text-right text-muted">{Math.round((k.value / jumlah) * 100)}%</span>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>
    </div>
  );
}