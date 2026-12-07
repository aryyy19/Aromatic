import formatPrice from '../../utils/formatPrice'

const genderLabels = { male: 'Pria', female: 'Wanita', unisex: 'Unisex' }
const display = (value) => value === null || value === undefined || value === '' ? 'Belum tersedia' : value
const rows = [
  { label: 'Nama', value: (product) => product.nama },
  { label: 'Merek', value: (product) => product.brand },
  { label: 'Harga', value: (product) => product.harga_rupiah == null ? null : formatPrice(product.harga_rupiah) },
  { label: 'Kategori', value: (product) => product.kategori },
  { label: 'Target pengguna', value: (product) => genderLabels[product.gender] || product.gender },
  { label: 'Jenis aroma', value: (product) => product.jenis },
  { label: 'Volume', value: (product) => product.volume_ml == null ? null : `${product.volume_ml} ml` },
  { label: 'Stok', value: (product) => product.stok == null ? null : Number(product.stok) > 0 ? `${product.stok} tersedia` : 'Habis' },
  { label: 'Deskripsi', value: (product) => product.deskripsi },
]

export default function ComparisonTable({ comparison }) {
  if (!Array.isArray(comparison?.products) || comparison.products.length !== 2) return null
  return (
    <div className="my-3">
      <div role="region" aria-label="Tabel perbandingan parfum, geser untuk melihat seluruh kolom" tabIndex={0} className="overflow-x-auto rounded-xl border border-[#e9e4ee] focus-visible:outline-2 focus-visible:outline-[#633e9e]">
        <table className="w-full min-w-[440px] table-fixed border-collapse text-left text-xs leading-6 sm:text-sm">
          <caption className="border-b border-[#e9e4ee] bg-white px-4 py-3 text-left text-sm font-semibold text-[#181322]">Perbandingan parfum</caption>
          <thead className="bg-[#f7f5fa] text-[#181322]">
            <tr>
              <th scope="col" className="w-[28%] px-3 py-3 font-medium">Detail</th>
              {comparison.products.map((product, index) => <th scope="col" key={product.id} className="border-l border-[#e9e4ee] px-3 py-3 font-semibold">Produk {index + 1}</th>)}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.label} className="border-t border-[#e9e4ee] even:bg-[#fcfbfd]">
                <th scope="row" className="px-3 py-3 align-top font-medium text-[#6e677a]">{row.label}</th>
                {comparison.products.map((product) => <td key={product.id} className="break-words border-l border-[#e9e4ee] px-3 py-3 align-top text-[#302939]">{display(row.value(product))}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-1 text-xs text-[#7c7488] sm:hidden">Geser tabel untuk melihat seluruh kolom.</p>
    </div>
  )
}
