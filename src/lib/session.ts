import "server-only";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

function key() {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32) throw new Error("AUTH_SECRET di .env.local minimal 32 karakter");
  return new TextEncoder().encode(secret);
}

export async function createSession(userId: number) {
  const token = await new SignJWT({ uid: userId })
    .setProtectedHeader({ alg: "HS256" })
    .setExpirationTime("7d")
    .sign(key());
  (await cookies()).set("session", token, {
    httpOnly: true,
    sameSite: "lax",
    secure: false, // ubah ke true kalau web sudah online (HTTPS)
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function getUserId(): Promise<number | null> {
  const token = (await cookies()).get("session")?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, key(), { algorithms: ["HS256"] });
    return Number(payload.uid);
  } catch {
    return null;
  }
}

export async function requireUserId() {
  const id = await getUserId();
  if (!id) redirect("/login");
  return id;
}

export async function destroySession() {
  (await cookies()).delete("session");
}