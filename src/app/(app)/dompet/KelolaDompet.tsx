import type { RowDataPacket } from "mysql2";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireUserId } from "@/lib/session";
import { transfer } from "./actions";

async function kelola(form: FormData) {
  "use server";
  const userId = await requireUserId();
  const aksi = form.get("aksi");
  const id = Number(form.get("id"));
  const nama = String(form.get("nama") ?? "").trim().slice(0, 40);
  const awal = Math.max(0, Math.trunc(Number(form.get("awal")) || 0));

  if (aksi === "tambah" && nama) {
    await db.execute(
      "INSERT INTO wallets (user_id, name, type) VALUES (?, ?, 'bank') ON DUPLICATE KEY UPDATE is_archived = 0",
      [userId, nama]);
  } else if (aksi === "simpan" && nama) {
    await db.execute("UPDATE IGNORE wallets SET name = ?, initial_balance = ? WHERE id = ? AND user_id = ?",
      [nama, awal, id, userId]);
  } else if (aksi === "tabungan") {
    await db.execute("UPDATE wallets SET is_savings = (id = ?) WHERE user_id = ?", [id, userId]);
  } else if (aksi === "sembunyikan") {
    const [[w]] = await db.execute<RowDataPacket[]>(
      "SELECT balance FROM wallet_balances WHERE id = ? AND user_id = ?", [id, userId]);
    if (w && Number(w.balance) === 0) {
      await db.execute("UPDATE wallets SET is_archived = 1, is_savings = 0 WHERE id = ? AND user_id = ?", [id, userId]);
    }
  }
  revalidatePath("/dompet");
}

const field = "h-11 w-full rounded-xl border border-line bg-surface px-3";
const link = "cursor-pointer text-sm font-semibold underline";
const rupiah = (n: number) => (n < 0 ? "−" : "") + "Rp" + Math.abs(n).toLocaleString("id-ID");

export default async function KelolaDompet({ userId }: { userId: number }) {
  const [wallets] = await db.execute<RowDataPacket[]>(
    `SELECT v.id, v.name, v.balance, w.initial_balance AS awal, w.is_savings AS tabungan
     FROM wallet_balances v JOIN wallets w ON w.id = v.id
     WHERE v.user_id = ? AND v.is_archived = 0 ORDER BY w.is_savings DESC, v.id`, [userId]);
  const tabungan = wallets.find((w) => w.tabungan);
  const bulanan = wallets.filter((w) => !w.tabungan).reduce((a, w) => a + Number(w.balance), 0);
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" });

  return (
    <>
      <p className="mt-2 text-muted">
        Uang bulanan {rupiah(bulanan)}
        {tabungan ? ` · Tabungan ${rupiah(Number(tabungan.balance))}` : " · Belum ada dompet tabungan"}
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {wallets.map((w) => (
          <section key={w.id} className={`rounded-2xl border p-4 ${w.tabungan ? "border-accent bg-surface" : "border-line bg-surface"}`}>
            <p className="text-sm text-muted">{w.name}{w.tabungan ? " · Tabungan" : ""}</p>
            <p className="mt-1 text-2xl font-semibold">{rupiah(Number(w.balance))}</p>

            {!w.tabungan && tabungan && Number(w.balance) > 0 && (
              <form action={transfer} className="mt-3 flex gap-2">
                <input type="hidden" name="dari" value={w.id} />
                <input type="hidden" name="ke" value={tabungan.id} />
                <input type="hidden" name="date" value={today} />
                <input key={w.balance} name="amount" type="number" min="1" max={Number(w.balance)} defaultValue={Number(w.balance)} aria-label="Jumlah ditabung" className={field} />
                <button className="shrink-0 cursor-pointer rounded-full bg-accent px-4 font-semibold">Tabung</button>
              </form>
            )}

            <details className="mt-3">
              <summary className="cursor-pointer text-sm text-muted">Ubah</summary>
              <form action={kelola} className="mt-2 space-y-2">
                <input type="hidden" name="id" value={w.id} />
                <input name="nama" required maxLength={40} defaultValue={w.name} aria-label="Nama dompet" className={field} />
                <input name="awal" type="number" min="0" defaultValue={Number(w.awal)} aria-label="Saldo awal" className={field} />
                <div className="flex gap-4">
                  <button name="aksi" value="simpan" className={link}>Simpan</button>
                  {!w.tabungan && <button name="aksi" value="tabungan" className={link}>Jadikan tabungan</button>}
                  {Number(w.balance) === 0 && <button name="aksi" value="sembunyikan" className={link}>Sembunyikan</button>}
                </div>
              </form>
            </details>
          </section>
        ))}
      </div>

      <form action={kelola} className="mt-4 flex gap-2">
        <input name="nama" required maxLength={40} placeholder="Nama bank baru" aria-label="Nama dompet baru" className={field} />
        <button name="aksi" value="tambah" className="shrink-0 cursor-pointer rounded-full border border-line bg-surface px-5">Tambah dompet</button>
      </form>
    </>
  );
}