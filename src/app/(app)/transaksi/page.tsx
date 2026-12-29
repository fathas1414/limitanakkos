import type { RowDataPacket } from "mysql2";
import { db } from "@/lib/db";
import { requireUserId } from "@/lib/session";
import { hapus, tambah } from "./actions";

const field = "h-11 w-full rounded-xl border border-line bg-surface px-3";
const rupiah = (n: string) => "Rp" + Number(n).toLocaleString("id-ID");

export default async function TransaksiPage() {
  const userId = await requireUserId();
  const query = async (sql: string) => (await db.execute<RowDataPacket[]>(sql, [userId]))[0];

  const categories = await query("SELECT id, name, type FROM categories WHERE user_id = ? ORDER BY id");
  const wallets = await query("SELECT id, name FROM wallets WHERE user_id = ? AND is_archived = 0 ORDER BY id");
  const rows = await query(
    `SELECT t.id, t.type, t.amount, t.date, t.note, c.name AS category, w.name AS wallet
     FROM transactions t
     JOIN wallets w ON w.id = t.wallet_id
     LEFT JOIN categories c ON c.id = t.category_id
     WHERE t.user_id = ? ORDER BY t.date DESC, t.id DESC LIMIT 50`);
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" });

  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-semibold">Transaksi</h1>

      <form action={tambah} className="mt-6 grid gap-3 rounded-2xl border border-line bg-surface p-4 sm:grid-cols-2">
        <input name="amount" type="number" min="1" required placeholder="Nominal (Rp)" aria-label="Nominal" className={field} />
        <select name="category" required aria-label="Kategori" className={field}>
          {(["expense", "income"] as const).map((type) => (
            <optgroup key={type} label={type === "expense" ? "Pengeluaran" : "Pemasukan"}>
              {categories.filter((c) => c.type === type).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </optgroup>
          ))}
        </select>
        <select name="wallet" required aria-label="Dompet" className={field}>
          {wallets.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
        </select>
        <input name="date" type="date" required defaultValue={today} aria-label="Tanggal" className={field} />
        <input name="note" maxLength={200} placeholder="Catatan (opsional)" aria-label="Catatan" className={field} />
        <button className="h-11 cursor-pointer rounded-full bg-accent font-semibold">Simpan</button>
      </form>

      <ul className="mt-6 divide-y divide-line rounded-2xl border border-line bg-surface">
        {rows.length === 0 && <li className="p-4 text-muted">Belum ada transaksi. Catat yang pertama lewat form ini</li>}
        {rows.map((t) => (
          <li key={t.id} className="flex items-center gap-4 p-4">
            <div className="mr-auto">
              <p className="font-medium">{t.note || t.category || "Tanpa kategori"}</p>
              <p className="text-sm text-muted">{t.category} · {t.wallet} · {t.date}</p>
            </div>
            <p className={t.type === "income" ? "font-semibold text-emerald-700" : "font-semibold"}>
              {t.type === "income" ? "+" : "−"}{rupiah(t.amount)}
            </p>
            <details className="text-sm">
              <summary className="cursor-pointer text-muted">Hapus</summary>
              <form action={hapus}>
                <input type="hidden" name="id" value={t.id} />
                <button className="mt-1 cursor-pointer text-danger">Ya, hapus</button>
              </form>
            </details>
          </li>
        ))}
      </ul>
    </div>
  );
}