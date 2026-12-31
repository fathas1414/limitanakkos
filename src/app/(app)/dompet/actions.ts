"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireUserId } from "@/lib/session";

export async function ubahSaldoAwal(form: FormData) {
  const userId = await requireUserId();
  const saldo = z.coerce.number().int().min(0).max(999_999_999).parse(form.get("saldo"));
  await db.execute("UPDATE wallets SET initial_balance = ? WHERE id = ? AND user_id = ?",
    [saldo, Number(form.get("id")), userId]);
  revalidatePath("/dompet");
}

const schema = z.object({
  dari: z.coerce.number().int(),
  ke: z.coerce.number().int(),
  amount: z.coerce.number().int().positive().max(999_999_999),
  date: z.iso.date(),
});

export async function transfer(form: FormData) {
  const userId = await requireUserId();
  const d = schema.parse(Object.fromEntries(form));
  if (d.dari === d.ke) redirect("/dompet?error=sama");
  await db.execute(
    "INSERT INTO transfers (user_id, from_wallet_id, to_wallet_id, amount, date) VALUES (?, ?, ?, ?, ?)",
    [userId, d.dari, d.ke, d.amount, d.date]);
  redirect("/dompet");
}

export async function hapusTransfer(form: FormData) {
  const userId = await requireUserId();
  await db.execute("DELETE FROM transfers WHERE id = ? AND user_id = ?",
    [Number(form.get("id")), userId]);
  revalidatePath("/dompet");
}