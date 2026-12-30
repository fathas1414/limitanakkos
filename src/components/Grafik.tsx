"use client";

import { Bar, BarChart, Pie, PieChart, Rectangle, ResponsiveContainer, Tooltip, XAxis } from "recharts";

const rupiah = (n: number) => "Rp" + n.toLocaleString("id-ID");

export type Hari = { tgl: string; total: number; jumlah: number; fill: string };
export type Kategori = { name: string; value: number; fill: string };

export function GrafikHarian({ data }: { data: Hari[] }) {
  return (
    <ResponsiveContainer width="100%" height={240}>
      <BarChart data={data}>
        <XAxis dataKey="tgl" tickLine={false} axisLine={false} fontSize={12} />
        <Tooltip
          cursor={{ fill: "#f2f0eb" }}
          content={({ active, payload }) => {
            const h = payload?.[0]?.payload as Hari | undefined;
            if (!active || !h) return null;
            return (
              <div className="rounded-xl border border-line bg-surface p-3 text-sm">
                <p>Tanggal {h.tgl}</p>
                <p className="font-semibold">{rupiah(h.total)}</p>
                <p className="text-muted">{h.jumlah} transaksi</p>
              </div>
            );
          }}
        />
        <Bar dataKey="total" shape={(b) => <Rectangle {...b} radius={99} fill={b.payload.fill} />} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function DonutKategori({ data }: { data: Kategori[] }) {
  return (
    <ResponsiveContainer width="100%" height={200}>
      <PieChart>
        <Pie data={data} dataKey="value" innerRadius={65} outerRadius={95} />
        <Tooltip formatter={(v) => rupiah(Number(v))} />
      </PieChart>
    </ResponsiveContainer>
  );
}