import Link from "next/link";
import type { RowDataPacket } from "mysql2";
import { db } from "@/lib/db";
import { requireUserId } from "@/lib/session";
import { hapus, tambah, ubah } from "./actions";

const field = "h-11 w-full rounded-xl border border-line bg-surface px-3";
const rupiah = (n: string) => "Rp" + Number(n).toLocaleString("id-ID");
const tab = [["", "Semua"], ["expense", "Pengeluaran"], ["income", "Pemasukan"]];

type Params = { q?: string; tipe?: string; edit?: string };

export default async function TransaksiPage({ searchParams }: { searchParams: Promise<Params> }) {
  const userId = await requireUserId();
  const { q = "", tipe = "", edit } = await searchParams;
  const query = async (sql: string, params: (string | number)[]) =>
    (await db.execute<RowDataPacket[]>(sql, params))[0];
  const editId = Number(edit) || 0;

  const categories = await query("SELECT id, name, type FROM categories WHERE user_id = ? ORDER BY id", [userId]);
  const wallets = await query(
    `SELECT id, name FROM wallets WHERE user_id = ?
     AND (is_archived = 0 OR id IN (SELECT wallet_id FROM transactions WHERE id = ?)) ORDER BY id`,
    [userId, editId]);
  const [lama] = await query("SELECT * FROM transactions WHERE id = ? AND user_id = ?", [editId, userId]);

  const cari = `%${q}%`;
  const rows = await query(
    `SELECT t.id, t.type, t.amount, t.date, t.note, c.name AS category, w.name AS wallet
     FROM transactions t
     JOIN wallets w ON w.id = t.wallet_id
     LEFT JOIN categories c ON c.id = t.category_id
     WHERE t.user_id = ? AND (? = '' OR t.type = ?)
       AND (COALESCE(t.note, '') LIKE ? OR COALESCE(c.name, '') LIKE ? OR w.name LIKE ?)
     ORDER BY t.date DESC, t.id DESC LIMIT 100`,
    [userId, tipe, tipe, cari, cari, cari]);
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" });

  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-semibold">{lama ? "Ubah transaksi" : "Transaksi"}</h1>

      <form key={lama?.id ?? "baru"} action={lama ? ubah : tambah} className="mt-6 grid gap-3 rounded-2xl border border-line bg-surface p-4 sm:grid-cols-2">
        {lama && <input type="hidden" name="id" value={lama.id} />}
        <input name="amount" type="number" min="1" required defaultValue={lama ? Number(lama.amount) : ""} placeholder="Nominal (Rp)" aria-label="Nominal" className={field} />
        <select name="category" required defaultValue={lama?.category_id ?? undefined} aria-label="Kategori" className={field}>
          {(["expense", "income"] as const).map((type) => (
            <optgroup key={type} label={type === "expense" ? "Pengeluaran" : "Pemasukan"}>
              {categories.filter((c) => c.type === type).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </optgroup>
          ))}
        </select>
        <select name="wallet" required defaultValue={lama?.wallet_id} aria-label="Dompet" className={field}>
          {wallets.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
        </select>
        <input name="date" type="date" required defaultValue={lama?.date ?? today} aria-label="Tanggal" className={field} />
        <input name="note" maxLength={200} defaultValue={lama?.note ?? ""} placeholder="Catatan (opsional)" aria-label="Catatan" className={field} />
        <button className="h-11 cursor-pointer rounded-full bg-accent font-semibold">{lama ? "Simpan perubahan" : "Simpan"}</button>
        {lama && <Link href="/transaksi" className="text-sm underline">Batal</Link>}
      </form>

      <form action="/transaksi" className="mt-6 flex gap-2">
        <input type="hidden" name="tipe" value={tipe} />
        <input name="q" defaultValue={q} placeholder="Cari catatan, kategori, atau dompet" aria-label="Cari transaksi" className={field} />
        <button className="cursor-pointer rounded-full border border-line bg-surface px-5">Cari</button>
      </form>

      <div className="mt-3 flex gap-2">
        {tab.map(([nilai, label]) => (
          <Link key={label} href={{ pathname: "/transaksi", query: { tipe: nilai, q } }}
            className={`rounded-full px-4 py-2 text-sm ${tipe === nilai ? "bg-ink text-white" : "bg-sunken"}`}>
            {label}
          </Link>
        ))}
      </div>

      <ul className="mt-4 divide-y divide-line rounded-2xl border border-line bg-surface">
        {rows.length === 0 && <li className="p-4 text-muted">Tidak ada transaksi yang cocok</li>}
        {rows.map((t) => (
          <li key={t.id} className="flex items-center gap-4 p-4">
            <div className="mr-auto">
              <p className="font-medium">{t.note || t.category || "Tanpa kategori"}</p>
              <p className="text-sm text-muted">{t.category} · {t.wallet} · {t.date}</p>
            </div>
            <p className={t.type === "income" ? "font-semibold text-emerald-700" : "font-semibold"}>
              {t.type === "income" ? "+" : "−"}{rupiah(t.amount)}
            </p>
            <Link href={`/transaksi?edit=${t.id}`} className="text-sm text-muted">Ubah</Link>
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