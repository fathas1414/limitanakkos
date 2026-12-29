// Satu garis = satu hari dalam periode. Garis oranye = porsi budget yang sudah terpakai.
// Garis hitam tinggi = hari ini. Oranye melewati hari ini berarti terlalu boros.
export default function PenggarisHari({ totalHari, hariKe, terpakai }: {
  totalHari: number;
  hariKe: number;
  terpakai: number; // 0 sampai 1
}) {
  const terisi = Math.min(totalHari, Math.round(terpakai * totalHari));
  return (
    <div
      role="img"
      aria-label={`Hari ke-${hariKe} dari ${totalHari}, budget terpakai ${Math.round(terpakai * 100)}%`}
      className="flex h-16 items-end gap-1"
    >
      {Array.from({ length: totalHari }, (_, i) => (
        <span
          key={i}
          className={`flex-1 rounded-full ${i + 1 === hariKe ? "h-16 bg-ink" : i < terisi ? "h-12 bg-accent" : "h-12 bg-line"}`}
        />
      ))}
    </div>
  );
}