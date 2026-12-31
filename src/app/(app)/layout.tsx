import Link from "next/link";
import { requireUserId } from "@/lib/session";
import { logout } from "../login/actions";

const menu = [
  ["/", "Overview"],
  ["/transaksi", "Transaksi"],
  ["/dompet", "Dompet"],
  ["/kategori", "Kategori"],
  ["/pengaturan", "Pengaturan"],
];

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  await requireUserId();
  return (
    <div className="min-h-dvh md:flex">
      <nav className="flex flex-wrap items-center gap-2 border-b border-line bg-surface p-4 md:sticky md:top-0 md:h-dvh md:w-56 md:shrink-0 md:flex-col md:flex-nowrap md:items-stretch md:border-b-0 md:border-r">
        <p className="mr-auto font-semibold md:mb-4 md:mr-0">LimitAnakKos</p>
        {menu.map(([href, label]) => (
          <Link key={href} href={href} className="rounded-full px-4 py-2 hover:bg-sunken">{label}</Link>
        ))}
        <form action={logout} className="md:mt-auto">
          <button className="cursor-pointer rounded-full px-4 py-2 text-muted hover:bg-sunken">Keluar</button>
        </form>
      </nav>
      <main className="min-w-0 flex-1 p-4 md:p-8">{children}</main>
    </div>
  );
}