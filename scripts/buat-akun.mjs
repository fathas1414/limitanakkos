// Jalankan: node --env-file=.env.local scripts/buat-akun.mjs
import { createInterface } from "node:readline/promises";
import bcrypt from "bcryptjs";
import mysql from "mysql2/promise";

const rl = createInterface({ input: process.stdin, output: process.stdout });
const lines = rl[Symbol.asyncIterator]();
const ask = async (q) => { process.stdout.write(q); return (await lines.next()).value?.trim() ?? ""; };

const nama = await ask("Nama: ");
const email = (await ask("Email: ")).toLowerCase();
const password = await ask("Password (min. 8 karakter): ");
rl.close();
if (!nama || !email.includes("@") || password.length < 8) {
  console.error("Data belum lengkap atau password terlalu pendek");
  process.exit(1);
}

const { DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME } = process.env;
const db = await mysql.createConnection({ host: DB_HOST, port: Number(DB_PORT), user: DB_USER, password: DB_PASSWORD, database: DB_NAME });
try {
  await db.beginTransaction();
  const [{ insertId: id }] = await db.execute(
    "INSERT INTO users (full_name, email, password_hash) VALUES (?, ?, ?)",
    [nama, email, await bcrypt.hash(password, 12)]);

  const kategori = [
    ["Makan", "expense", "#FF6B2C", "utensils"], ["Kopi", "expense", "#A16207", "coffee"],
    ["Main", "expense", "#8B5CF6", "gamepad-2"], ["Transport", "expense", "#3B82F6", "bus"],
    ["Kos/Tagihan", "expense", "#14B8A6", "house"], ["Lainnya", "expense", "#A1A1AA", "tag"],
    ["Kiriman Ortu", "income", "#10B981", "hand-coins"], ["Gaji/Freelance", "income", "#0EA5E9", "briefcase"],
    ["Bonus", "income", "#F59E0B", "gift"], ["Lainnya", "income", "#A1A1AA", "wallet"],
  ];
  await db.query("INSERT INTO categories (user_id, name, type, color, icon) VALUES ?", [kategori.map((k) => [id, ...k])]);
  await db.query("INSERT INTO wallets (user_id, name, type) VALUES ?",
    [[[id, "Tunai", "cash"], [id, "Bank", "bank"], [id, "E-Wallet", "ewallet"]]]);
  await db.commit();
  console.log("Akun dibuat. Silakan login");
} catch (e) {
  await db.rollback();
  console.error(e.code === "ER_DUP_ENTRY" ? "Email sudah terdaftar" : e.message);
  process.exitCode = 1;
} finally {
  await db.end();
}