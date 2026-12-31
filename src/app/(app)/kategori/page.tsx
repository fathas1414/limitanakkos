import type { RowDataPacket } from "mysql2";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireUserId } from "@/lib/session";

async function kelola(form: FormData) {
  "use server";
  const userId = await requireUserId();
  const aksi = form.get("aksi");
  const id = Number(form.get("id"));
  const nama = String(form.get("nama") ?? "").trim().slice(0, 40);
  const tipe = form.get("tipe") === "income" ? "income" : "expense";
  const input = String(form.get("warna"));
  const warna = /^#[0-9a-f]{6}$/i.test(input) ? input : "#FF6B2C";

  if (aksi === "tambah" && nama) {
    await db.execute("INSERT IGNORE INTO categories (user_id, name, type, color) VALUES (?, ?, ?, ?)",
      [userId, nama, tipe, warna]);
  } else if (aksi === "simpan" && nama) {
    await db.execute("UPDATE IGNORE categories SET name = ?, color = ? WHERE id = ? AND user_id = ?",
      [nama, warna, id, userId]);
  } else if (aksi === "hapus") {
    await db.execute("DELETE FROM categories WHERE id = ? AND user_id = ?", [id, userId]);
  }
  revalidatePath("/kategori");
}

const field = "h-11 min-w-0 rounded-xl border border-line bg-surface px-3";
const color = "h-11 w-14 shrink-0 cursor-pointer rounded-xl border border-line bg-surface p-1";

export default async function Kategori() {
  const userId = await requireUserId();
  const [rows] = await db.execute<RowDataPacket[]>(
    "SELECT id, name, type, color FROM categories WHERE user_id = ? ORDER BY id", [userId]);

  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-semibold">Kategori</h1>

      <form action={kelola} className="mt-6 flex flex-wrap gap-2">
        <input name="nama" required maxLength={40} placeholder="Nama kategori baru" aria-label="Nama kategori" className={`${field} flex-1`} />
        <select name="tipe" aria-label="Tipe" className={field}>
          <option value="expense">Pengeluaran</option>
          <option value="income">Pemasukan</option>
        </select>
        <input name="warna" type="color" defaultValue="#ff6b2c" aria-label="Warna" className={color} />
        <button name="aksi" value="tambah" className="h-11 cursor-pointer rounded-full bg-accent px-5 font-semibold">Tambah</button>
      </form>

      {(["expense", "income"] as const).map((tipe) => (
        <section key={tipe} className="mt-8">
          <h2 className="font-semibold">{tipe === "expense" ? "Pengeluaran" : "Pemasukan"}</h2>
          <ul className="mt-3 divide-y divide-line rounded-2xl border border-line bg-surface">
            {rows.filter((k) => k.type === tipe).map((k) => (
              <li key={k.id} className="p-3">
                <form action={kelola} className="flex gap-2">
                  <input type="hidden" name="id" value={k.id} />
                  <input name="warna" type="color" defaultValue={k.color.toLowerCase()} aria-label="Warna" className={color} />
                  <input name="nama" required maxLength={40} defaultValue={k.name} aria-label="Nama kategori" className={`${field} flex-1`} />
                  <button name="aksi" value="simpan" className="cursor-pointer px-2 text-sm font-semibold underline">Simpan</button>
                </form>
                <details className="mt-1 text-sm">
                  <summary className="cursor-pointer text-muted">Hapus</summary>
                  <form action={kelola}>
                    <input type="hidden" name="id" value={k.id} />
                    <button name="aksi" value="hapus" className="cursor-pointer text-danger">Ya, hapus. Transaksinya jadi tanpa kategori</button>
                  </form>
                </details>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}