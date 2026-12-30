import type { RowDataPacket } from "mysql2";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireUserId } from "@/lib/session";

const schema = z.object({
  limit: z.coerce.number().int().positive().max(999_999_999),
  mulai: z.coerce.number().int().min(1).max(28),
});

async function simpan(form: FormData) {
  "use server";
  const userId = await requireUserId();
  const d = schema.parse(Object.fromEntries(form));
  await db.execute("UPDATE users SET monthly_budget_limit = ?, cycle_start_day = ? WHERE id = ?",
    [d.limit, d.mulai, userId]);
  redirect("/pengaturan?tersimpan=1");
}

const field = "mt-2 h-11 w-full rounded-xl border border-line bg-surface px-3";

export default async function Pengaturan({ searchParams }: { searchParams: Promise<{ tersimpan?: string }> }) {
  const userId = await requireUserId();
  const [[user]] = await db.execute<RowDataPacket[]>(
    "SELECT monthly_budget_limit AS budget, cycle_start_day AS mulai FROM users WHERE id = ?", [userId]);
  const { tersimpan } = await searchParams;

  return (
    <div className="max-w-md">
      <h1 className="text-2xl font-semibold">Pengaturan</h1>
      <form action={simpan} className="mt-6 space-y-4 rounded-2xl border border-line bg-surface p-6">
        <label className="block text-sm font-medium">
          Limit budget per periode (Rp)
          <input name="limit" type="number" min="1" required defaultValue={Number(user.budget)} className={field} />
        </label>
        <label className="block text-sm font-medium">
          Tanggal kiriman atau gajian (1–28)
          <input name="mulai" type="number" min="1" max="28" required defaultValue={user.mulai} className={field} />
        </label>
        <button className="h-11 w-full cursor-pointer rounded-full bg-accent font-semibold">Simpan</button>
        {tersimpan && <p role="status" className="text-sm text-emerald-700">Pengaturan tersimpan</p>}
      </form>
    </div>
  );
}