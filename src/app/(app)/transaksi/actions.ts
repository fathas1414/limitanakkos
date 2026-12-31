"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireUserId } from "@/lib/session";

const schema = z.object({
  amount: z.coerce.number().int().positive().max(999_999_999),
  category: z.coerce.number().int(),
  wallet: z.coerce.number().int(),
  date: z.iso.date(),
  note: z.string().trim().max(200),
});

export async function tambah(form: FormData) {
  const userId = await requireUserId();
  const d = schema.parse(Object.fromEntries(form));
  // tipe diambil dari kategori, dan kategori harus milik user ini
  await db.execute(
    `INSERT INTO transactions (user_id, wallet_id, category_id, type, amount, date, note)
     SELECT ?, ?, id, type, ?, ?, ? FROM categories WHERE id = ? AND user_id = ?`,
    [userId, d.wallet, d.amount, d.date, d.note || null, d.category, userId]);
  revalidatePath("/transaksi");
}

export async function hapus(form: FormData) {
  const userId = await requireUserId();
  await db.execute("DELETE FROM transactions WHERE id = ? AND user_id = ?",
    [Number(form.get("id")), userId]);
  revalidatePath("/transaksi");
}

export async function ubah(form: FormData) {
  const userId = await requireUserId();
  const d = schema.parse(Object.fromEntries(form));
  await db.execute(
    `UPDATE transactions t JOIN categories c ON c.id = ? AND c.user_id = t.user_id
     SET t.wallet_id = ?, t.category_id = c.id, t.type = c.type, t.amount = ?, t.date = ?, t.note = ?
     WHERE t.id = ? AND t.user_id = ?`,
    [d.category, d.wallet, d.amount, d.date, d.note || null, Number(form.get("id")), userId]);
  redirect("/transaksi");
}