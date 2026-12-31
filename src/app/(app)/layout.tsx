import Link from "next/link";
import { requireUserId } from "@/lib/session";
import { logout } from "../login/actions";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  await requireUserId();
  return (
    <div className="min-h-dvh md:flex">
      <nav className="flex items-center gap-2 border-b border-line bg-surface p-4 md:w-56 md:flex-col md:items-stretch md:border-b-0 md:border-r md:sticky md:top-0 md:h-dvh">
        <p className="mr-auto font-semibold md:mb-4 md:mr-0">LimitAnakKos</p>
        <Link href="/" className="rounded-full px-4 py-2 hover:bg-sunken">Overview</Link>
        <Link href="/transaksi" className="rounded-full px-4 py-2 hover:bg-sunken">Transaksi</Link>
                <Link href="/dompet" className="rounded-full px-4 py-2 hover:bg-sunken">Dompet</Link>
        <Link href="/pengaturan" className="rounded-full px-4 py-2 hover:bg-sunken">Pengaturan</Link>
        <form action={logout} className="md:mt-auto">
          <button className="cursor-pointer rounded-full px-4 py-2 text-muted hover:bg-sunken">Keluar</button>
        </form>
      </nav>
      <main className="flex-1 p-4 md:p-8">{children}</main>
    </div>
  );
}