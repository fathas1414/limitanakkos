import type { RowDataPacket } from "mysql2";
import { db } from "@/lib/db";
import { requireUserId } from "@/lib/session";
import { hapusTransfer, transfer } from "./actions";
import KelolaDompet from "./KelolaDompet";

const field = "h-11 w-full rounded-xl border border-line bg-surface px-3";
const kartu = "rounded-2xl border border-line bg-surface p-4";
const rupiah = (n: string) => "Rp" + Number(n).toLocaleString("id-ID");

export default async function Dompet({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const userId = await requireUserId();
  const query = async (sql: string) => (await db.execute<RowDataPacket[]>(sql, [userId]))[0];
  const wallets = await query(
    "SELECT id, name FROM wallets WHERE user_id = ? AND is_archived = 0 ORDER BY id");
  const riwayat = await query(
    `SELECT t.id, t.amount, t.date, a.name AS dari, b.name AS ke FROM transfers t
     JOIN wallets a ON a.id = t.from_wallet_id JOIN wallets b ON b.id = t.to_wallet_id
     WHERE t.user_id = ? ORDER BY t.date DESC, t.id DESC LIMIT 20`);
  const { error } = await searchParams;
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" });
  const pilihan = wallets.map((w) => <option key={w.id} value={w.id}>{w.name}</option>);

  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-semibold">Dompet</h1>

      <KelolaDompet userId={userId} />

      <h2 className="mt-8 font-semibold">Transfer antar dompet</h2>
      <form action={transfer} className={`${kartu} mt-3 grid gap-3 sm:grid-cols-2`}>
        <label className="text-sm">Dari<select name="dari" className={`${field} mt-1`}>{pilihan}</select></label>
        <label className="text-sm">Ke<select name="ke" defaultValue={wallets[1]?.id} className={`${field} mt-1`}>{pilihan}</select></label>
        <input name="amount" type="number" min="1" required placeholder="Nominal (Rp)" aria-label="Nominal" className={field} />
        <input name="date" type="date" required defaultValue={today} aria-label="Tanggal" className={field} />
        {error && <p role="alert" className="text-sm text-danger">Dompet asal dan tujuan harus berbeda</p>}
        <button className="h-11 cursor-pointer rounded-full bg-accent font-semibold sm:col-span-2">Pindahkan</button>
      </form>

      {riwayat.length > 0 && (
        <ul className={`${kartu} mt-4 divide-y divide-line`}>
          {riwayat.map((t) => (
            <li key={t.id} className="flex items-center gap-4 py-3">
              <p className="mr-auto">{t.dari} → {t.ke}<span className="block text-sm text-muted">{t.date}</span></p>
              <p className="font-semibold">{rupiah(t.amount)}</p>
              <details className="text-sm">
                <summary className="cursor-pointer text-muted">Hapus</summary>
                <form action={hapusTransfer}>
                  <input type="hidden" name="id" value={t.id} />
                  <button className="cursor-pointer text-danger">Ya, hapus</button>
                </form>
              </details>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}