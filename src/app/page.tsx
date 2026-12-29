import { requireUserId } from "@/lib/session";
import { logout } from "./login/actions";

// Sementara. Diganti dashboard di tahap berikutnya.
export default async function Home() {
  await requireUserId();
  return (
    <main className="p-8">
      <h1 className="text-2xl font-semibold">Kamu sudah masuk</h1>
      <form action={logout}>
        <button className="mt-4 h-10 cursor-pointer rounded-full border border-line bg-surface px-6">Keluar</button>
      </form>
    </main>
  );
}