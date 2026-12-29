import { redirect } from "next/navigation";
import PenggarisHari from "@/components/PenggarisHari";
import { getUserId } from "@/lib/session";
import LoginForm from "./LoginForm";

export default async function LoginPage() {
  if (await getUserId()) redirect("/");

  return (
    <main className="grid min-h-dvh lg:grid-cols-2">
      <section className="flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm">
          <p className="font-semibold">LimitAnakKos</p>
          <h1 className="mt-8 text-3xl font-semibold">Masuk ke catatanmu</h1>
          <LoginForm />
        </div>
      </section>

      <section className="flex items-center justify-center border-t border-line bg-sunken px-6 py-12 lg:border-l lg:border-t-0">
        <div className="w-full max-w-md">
          <h2 className="text-2xl font-semibold">Biar kiriman cukup sampai kiriman berikutnya</h2>
          <figure className="mt-8 rounded-2xl border border-line bg-surface p-6">
            <p className="text-sm text-muted">Sisa budget</p>
            <p className="mt-1 text-4xl font-semibold">Rp630.000</p>
            <p className="mt-1 text-sm text-muted">Rp70.000 per hari untuk 9 hari lagi</p>
            <div className="mt-6">
              <PenggarisHari totalHari={30} hariKe={22} terpakai={0.685} />
            </div>
            <figcaption className="mt-4 text-xs text-muted">Contoh tampilan</figcaption>
          </figure>
        </div>
      </section>
    </main>
  );
}