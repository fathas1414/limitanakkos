"use server";

import bcrypt from "bcryptjs";
import type { RowDataPacket } from "mysql2";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { createSession, destroySession } from "@/lib/session";

export type LoginState = { error?: string; email?: string };

export async function login(_: LoginState, form: FormData): Promise<LoginState> {
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const password = String(form.get("password") ?? "");

  let user: RowDataPacket | undefined;
  try {
    const [rows] = await db.execute<RowDataPacket[]>(
      "SELECT id, password_hash FROM users WHERE email = ?", [email]);
    user = rows[0];
  } catch {
    return { email, error: "Database tidak tersambung. Cek MySQL di XAMPP sudah Start" };
  }

  if (!user || !(await bcrypt.compare(password, user.password_hash))) {
    return { email, error: "Email atau password salah" };
  }
  await createSession(user.id);
  redirect("/");
}

export async function logout() {
  await destroySession();
  redirect("/login");
}