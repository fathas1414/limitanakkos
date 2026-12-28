import { db } from "@/lib/db";

export async function GET() {
  const [rows] = await db.query("SHOW TABLES");
  return Response.json(rows);
}