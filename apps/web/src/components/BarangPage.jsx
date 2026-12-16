import { Plus } from "lucide-react";
import { formatRupiah } from "../utils/format";

export default function BarangPage({ barang, onAdd, onEdit }) {
  return (
    <>
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-slate-500">Katalog inventaris</p>
          <h2 className="display mt-1 text-3xl font-bold">Daftar barang</h2>
        </div>
        <button
          onClick={onAdd}
          className="flex items-center gap-2 rounded-xl bg-[#198754] px-4 py-3 text-sm font-bold text-white hover:bg-[#126b41]"
        >
          <Plus size={18} /> Tambah barang
        </button>
      </div>
      <div className="overflow-hidden rounded-2xl border border-[#e1e8e1] bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-[#f8faf8] text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-4">Nama barang</th>
                <th className="px-5 py-4">Harga Beli</th>
                <th className="px-5 py-4">Harga Jual</th>
                <th className="px-5 py-4">Stok saat ini</th>
                <th className="px-5 py-4">Batas minimum</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {barang.map((item) => (
                <tr key={item.id_barang}>
                  <td className="px-5 py-4 font-semibold">{item.nama_barang}</td>
                  <td className="px-5 py-4 text-slate-600">
                    {formatRupiah(item.harga_beli)}
                  </td>
                  <td className="px-5 py-4 font-medium text-emerald-700">
                    {formatRupiah(item.harga_jual)}
                  </td>
                  <td className="px-5 py-4 font-bold">{item.stok_saat_ini}</td>
                  <td className="px-5 py-4 text-slate-500">{item.stok_minimum}</td>
                  <td className="px-5 py-4">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-bold ${item.stok_saat_ini <= item.stok_minimum
                          ? "bg-red-50 text-red-600"
                          : "bg-emerald-50 text-emerald-700"
                        }`}
                    >
                      {item.stok_saat_ini <= item.stok_minimum
                        ? "Stok rendah"
                        : "Aman"}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <button
                      onClick={() => onEdit(item)}
                      className="font-bold text-emerald-700 hover:underline"
                    >
                      Edit
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!barang.length && (
          <p className="p-10 text-center text-slate-500">
            Belum ada barang terdaftar.
          </p>
        )}
      </div>
    </>
  );
}
