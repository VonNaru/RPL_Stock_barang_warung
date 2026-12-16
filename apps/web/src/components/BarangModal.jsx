import { useState } from "react";
import { X } from "lucide-react";

export default function BarangModal({ item, onClose, onSave }) {
  const [form, setForm] = useState({
    nama_barang: item?.nama_barang || "",
    stok_saat_ini: item?.stok_saat_ini ?? 0,
    stok_minimum: item?.stok_minimum ?? 0,
    harga_beli: item?.harga_beli ?? 0,
    harga_jual: item?.harga_jual ?? 0,
  });

  const update = (key, value) => {
    // Prevent negative numbers for numeric fields
    if (['stok_saat_ini', 'stok_minimum', 'harga_beli', 'harga_jual'].includes(key)) {
      const num = Number(value);
      if (num < 0) return; // ignore negative input
      setForm({
        ...form,
        [key]: key === "nama_barang" ? value : num,
      });
    } else {
      setForm({ ...form, [key]: value });
    }
  };


  const handleSave = () => {
    onSave({
      ...form,
      stok_saat_ini: Number(form.stok_saat_ini) || 0,
      stok_minimum: Number(form.stok_minimum) || 0,
      harga_beli: Number(form.harga_beli) || 0,
      harga_jual: Number(form.harga_jual) || 0,
    });
  };

  return (
    <div className="fixed inset-0 z-20 flex items-center justify-center bg-[#17211b]/40 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[.18em] text-emerald-700">
              Master barang
            </p>
            <h2 className="display mt-1 text-2xl font-bold">
              {item ? "Edit barang" : "Tambah barang"}
            </h2>
          </div>
          <button
            onClick={onClose}
            aria-label="Tutup"
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
          >
            <X size={20} />
          </button>
        </div>
        <div className="mt-6 space-y-4">
          <label className="block text-sm font-semibold">
            Nama barang
            <input
              value={form.nama_barang}
              onChange={(event) => update("nama_barang", event.target.value)}
              className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-emerald-500"
              placeholder="Contoh: Beras 5 kg"
            />
          </label>
          <div className="grid grid-cols-2 gap-4">
            <label className="block text-sm font-semibold">
              Stok saat ini
              <input
                type="number"
                min="0"
                onFocus={(event) => event.target.select()}
                value={form.stok_saat_ini}
                onChange={(event) =>
                  update("stok_saat_ini", event.target.value)
                }
                className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3"
              />
            </label>
            <label className="block text-sm font-semibold">
              Stok minimum
              <input
                type="number"
                min="0"
                onFocus={(event) => event.target.select()}
                value={form.stok_minimum}
                onChange={(event) => update("stok_minimum", event.target.value)}
                className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3"
              />
            </label>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <label className="block text-sm font-semibold">
              Harga Beli / Dus
              <input
                type="number"
                min="0"
                onFocus={(event) => event.target.select()}
                value={form.harga_beli}
                onChange={(event) => update("harga_beli", event.target.value)}
                className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3"
                placeholder="0"
              />
            </label>
            <label className="block text-sm font-semibold">
              Harga Jual / Dus
              <input
                type="number"
                min="0"
                onFocus={(event) => event.target.select()}
                value={form.harga_jual}
                onChange={(event) => update("harga_jual", event.target.value)}
                className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3"
                placeholder="0"
              />
            </label>
          </div>
        </div>
        <div className="mt-7 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="rounded-xl px-4 py-3 text-sm font-semibold text-slate-500 hover:bg-slate-100"
          >
            Batal
          </button>
          <button
            onClick={handleSave}
            className="rounded-xl bg-[#198754] px-5 py-3 text-sm font-bold text-white hover:bg-[#126b41]"
          >
            Simpan barang
          </button>
        </div>
      </div>
    </div>
  );
}
