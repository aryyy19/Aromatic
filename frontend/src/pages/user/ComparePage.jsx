import { useMemo, useState } from 'react'
import { useNavigate, useOutletContext } from 'react-router-dom'
import Icon from '../../components/shared/Icon'
import formatPrice from '../../components/shared/formatPrice'
import ProductImage from '../../components/user/ProductImage'
import { useProducts } from '../../utils/ProductContext'
import { useCart } from '../../utils/CartContext'
import {
  enrichProduct,
  FALLBACK_PRODUCTS,
  getGenderLabel,
} from '../../utils/catalogData'
import useDocumentSeo from '../../utils/useDocumentSeo'

export default function ComparePage() {
  const navigate = useNavigate()
  const { addToCart: onAddToCart, buyNow: onBuyNow, openProductPage: onProductOpen } =
    useOutletContext()
  const { products: catalogProducts } = useProducts()
  const {
    clearCompare: onClearCompare,
    compareNotice,
    compareProducts,
    removeCompare: onRemoveCompare,
    toggleCompare: onToggleCompare,
  } = useCart()
  const onBack = () => navigate('/')
  const [onlyDifferences, setOnlyDifferences] = useState(false)
  const [selectedToAdd, setSelectedToAdd] = useState('')

  useDocumentSeo({
    title:
      compareProducts.length > 0
        ? `Bandingkan ${compareProducts.map((p) => p.name).join(' vs ')} | Aromatic`
        : 'Bandingkan Parfum | Aromatic',
    description:
      'Bandingkan spesifikasi parfum, harga, volume, konsentrasi, dan karakter aroma (top, heart, base notes) secara berdampingan di Aromatic.',
  })

  const availableCatalog = useMemo(() => {
    const pool = catalogProducts.length > 0 ? catalogProducts : FALLBACK_PRODUCTS
    const comparedIds = new Set(compareProducts.map((item) => item.id))
    return pool.filter((item) => !comparedIds.has(item.id))
  }, [catalogProducts, compareProducts])

  const enrichedItems = useMemo(
    () => compareProducts.map((item) => enrichProduct(item)),
    [compareProducts],
  )

  const lowestPrice = useMemo(() => {
    if (enrichedItems.length < 2) return null
    const prices = enrichedItems.map((item) => Number(item.price) || 0)
    const min = Math.min(...prices)
    const max = Math.max(...prices)
    return min < max ? min : null
  }, [enrichedItems])

  const comparisonRows = useMemo(() => {
    const rows = [
      {
        key: 'price',
        label: 'Harga',
        getRaw: (p) => String(p.price),
        render: (p) => {
          const isBestPrice =
            lowestPrice !== null && Number(p.price) === lowestPrice
          return (
            <div className="flex flex-wrap items-center gap-1.5">
              <strong className="text-sm font-extrabold text-[#633e9e] sm:text-base">
                {formatPrice(p.price)}
              </strong>
              {isBestPrice && (
                <span className="rounded-full bg-[#eefaf1] px-2 py-0.5 text-[10px] font-bold text-[#24663b]">
                  Harga Terbaik
                </span>
              )}
            </div>
          )
        },
      },
      {
        key: 'brand',
        label: 'Brand',
        getRaw: (p) => p.brand || '—',
        render: (p) => (
          <span className="font-semibold text-[#181322]">{p.brand || '—'}</span>
        ),
      },
      {
        key: 'target_gender',
        label: 'Target Pengguna',
        getRaw: (p) => getGenderLabel(p),
        render: (p) => (
          <span className="inline-flex rounded-full bg-[#f4effa] px-2.5 py-0.5 text-[11px] font-bold text-[#633e9e]">
            {getGenderLabel(p)}
          </span>
        ),
      },
      {
        key: 'fragrance_type',
        label: 'Konsentrasi / Jenis',
        getRaw: (p) => p.fragrance_type || 'Eau de Parfum',
        render: (p) => p.fragrance_type || 'Eau de Parfum',
      },
      {
        key: 'volume_ml',
        label: 'Volume',
        getRaw: (p) => (p.volume_ml ? `${p.volume_ml} ml` : '50 ml'),
        render: (p) => (p.volume_ml ? `${p.volume_ml} ml` : '50 ml'),
      },
      {
        key: 'top_notes',
        label: 'Aroma Atas',
        getRaw: (p) => p.notes?.top || '—',
        render: (p) => p.notes?.top || '—',
      },
      {
        key: 'heart_notes',
        label: 'Aroma Tengah',
        getRaw: (p) => p.notes?.heart || '—',
        render: (p) => p.notes?.heart || '—',
      },
      {
        key: 'base_notes',
        label: 'Aroma Dasar',
        getRaw: (p) => p.notes?.base || '—',
        render: (p) => p.notes?.base || '—',
      },
      {
        key: 'stock',
        label: 'Ketersediaan Stok',
        getRaw: (p) => (Number(p.stock) > 0 ? `Tersedia (${p.stock})` : 'Habis'),
        render: (p) =>
          Number(p.stock) > 0 ? (
            <span className="inline-flex rounded-full bg-[#eefaf1] px-2.5 py-0.5 text-[11px] font-bold text-[#24663b]">
              Tersedia ({p.stock})
            </span>
          ) : (
            <span className="inline-flex rounded-full bg-[#fdf2f4] px-2.5 py-0.5 text-[11px] font-bold text-[#b42c47]">
              Stok Habis
            </span>
          ),
      },
    ]

    if (!onlyDifferences || enrichedItems.length < 2) {
      return rows
    }

    return rows.filter((row) => {
      const uniqueValues = new Set(enrichedItems.map((item) => row.getRaw(item)))
      return uniqueValues.size > 1
    })
  }, [enrichedItems, lowestPrice, onlyDifferences])

  function handleQuickAdd(event) {
    event.preventDefault()
    if (!selectedToAdd) return
    const target = availableCatalog.find(
      (item) => String(item.id) === String(selectedToAdd),
    )
    if (target) {
      onToggleCompare(target)
      setSelectedToAdd('')
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#f2ecf9] pb-4">
        <div className="flex items-center gap-3">
          <button
            aria-label="Kembali ke toko"
            className="inline-flex h-10 items-center gap-2 rounded-full bg-[#f4effa] px-3.5 text-xs font-bold text-[#181322] transition-colors hover:bg-[#e8ddf6]"
            onClick={onBack}
            type="button"
          >
            <Icon name="arrowLeft" size={18} />
            <span>Kembali</span>
          </button>
          <div>
            <h1 className="text-xl font-extrabold tracking-tight text-[#181322] uppercase sm:text-2xl">
              BANDINGKAN PARFUM
            </h1>
            <p className="text-xs text-[#6e677a]">
              Bandingkan hingga 3 parfum secara berdampingan ({enrichedItems.length}/3 dipilih)
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {enrichedItems.length >= 2 && (
            <label className="flex cursor-pointer items-center gap-2 rounded-full border border-[#e6dcf3] bg-[#fcfbfe] px-3.5 py-2 text-xs font-bold text-[#181322]">
              <input
                checked={onlyDifferences}
                className="h-4 w-4 accent-[#633e9e]"
                onChange={(event) => setOnlyDifferences(event.target.checked)}
                type="checkbox"
              />
              <span>Hanya perbedaan</span>
            </label>
          )}
          {enrichedItems.length > 0 && (
            <button
              className="rounded-full border border-[#f1c4cd] bg-[#fdf2f4] px-4 py-2 text-xs font-bold text-[#c93b55] transition-colors hover:bg-[#fbe3e8]"
              onClick={onClearCompare}
              type="button"
            >
              Hapus Semua
            </button>
          )}
        </div>
      </div>

      {compareNotice && (
        <p
          className="rounded-2xl border border-[#f2d699] bg-[#fff7e6] px-4 py-3 text-xs font-semibold text-[#9a6700]"
          role="status"
        >
          {compareNotice}
        </p>
      )}

      {/* Quick Product Picker when < 3 products */}
      {enrichedItems.length < 3 && availableCatalog.length > 0 && (
        <form
          className="flex flex-col gap-2.5 rounded-2xl border border-[#efeaf5] bg-[#fcfbfe] p-4 sm:flex-row sm:items-center"
          onSubmit={handleQuickAdd}
        >
          <div className="flex flex-1 items-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#f3edf9] text-[#633e9e]">
              <Icon name="compare" size={17} />
            </span>
            <select
              aria-label="Pilih parfum untuk dibandingkan"
              className="h-10 w-full rounded-xl border border-[#e3d9ef] bg-white px-3 text-xs font-medium text-[#181322] outline-none focus:border-[#633e9e] sm:text-sm"
              onChange={(event) => setSelectedToAdd(event.target.value)}
              value={selectedToAdd}
            >
              <option value="">
                Pilih parfum untuk ditambahkan ke perbandingan…
              </option>
              {availableCatalog.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name} — {item.brand} ({formatPrice(item.price)})
                </option>
              ))}
            </select>
          </div>
          <button
            className="h-10 shrink-0 rounded-xl bg-[#6b43a8] px-5 text-xs font-bold tracking-wider text-white uppercase transition-colors hover:bg-[#57348f] disabled:cursor-not-allowed disabled:opacity-50"
            disabled={!selectedToAdd}
            type="submit"
          >
            + Tambahkan
          </button>
        </form>
      )}

      {enrichedItems.length === 0 ? (
        <div className="flex min-h-72 flex-col items-center justify-center rounded-2xl border border-dashed border-[#dfd3ef] bg-[#fcfbfe] px-6 py-12 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#f3edf9] text-[#633e9e]">
            <Icon name="compare" size={24} />
          </span>
          <h2 className="mt-4 text-lg font-extrabold text-[#181322]">
            Belum ada parfum untuk dibandingkan
          </h2>
          <p className="mt-1.5 max-w-md text-xs leading-relaxed text-[#6e677a] sm:text-sm">
            Pilih parfum dari daftar di atas atau ketuk ikon bandingkan pada kartu parfum di katalog untuk membandingkan harga, volume, dan karakter aromanya.
          </p>
          <button
            className="mt-6 rounded-full bg-[#6b43a8] px-6 py-2.5 text-xs font-bold tracking-wider text-white uppercase transition-colors hover:bg-[#57348f]"
            onClick={onBack}
            type="button"
          >
            Jelajahi Katalog
          </button>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#efeaf5] bg-white shadow-[0_6px_24px_rgba(24,19,34,0.04)]">
          <table className="w-full min-w-[640px] border-collapse text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-[#efeaf5] bg-[#fcfbfe]">
                <th className="w-44 p-4 align-bottom text-xs font-extrabold tracking-wider text-[#6e677a] uppercase">
                  Spesifikasi
                </th>
                {enrichedItems.map((product) => (
                  <th className="min-w-[190px] p-4 align-top" key={product.id}>
                    <div className="relative rounded-2xl border border-[#efeaf5] bg-white p-3">
                      <button
                        aria-label={`Hapus ${product.name} dari perbandingan`}
                        className="absolute right-2 top-2 z-10 flex h-7 w-7 items-center justify-center rounded-full bg-white/95 text-[#6e677a] shadow-sm hover:bg-[#fdf2f4] hover:text-[#c93b55]"
                        onClick={() => onRemoveCompare(product.id)}
                        type="button"
                      >
                        <Icon name="close" size={14} strokeWidth={2.2} />
                      </button>

                      <button
                        className="block w-full text-left"
                        onClick={() => onProductOpen(product)}
                        type="button"
                      >
                        <div className="aspect-[4/3] w-full overflow-hidden rounded-xl bg-[#f4effa]">
                          <ProductImage product={product} />
                        </div>
                        <span className="mt-2.5 block truncate text-sm font-extrabold text-[#181322] hover:text-[#633e9e]">
                          {product.name}
                        </span>
                      </button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="divide-y divide-[#f2ecf9]">
              {comparisonRows.map((row) => (
                <tr key={row.key}>
                  <th className="bg-[#fcfbfe] px-4 py-3.5 text-xs font-bold text-[#6e677a]">
                    {row.label}
                  </th>
                  {enrichedItems.map((product) => (
                    <td className="px-4 py-3.5 text-[#181322]" key={product.id}>
                      {row.render(product)}
                    </td>
                  ))}
                </tr>
              ))}

              {/* Action Row */}
              <tr className="bg-[#fcfbfe]">
                <th className="px-4 py-4 text-xs font-bold text-[#6e677a]">
                  Aksi Cepat
                </th>
                {enrichedItems.map((product) => {
                  const isOutOfStock = Number(product.stock) < 1
                  return (
                    <td className="px-4 py-4" key={product.id}>
                      <div className="flex gap-2">
                        <button
                          aria-label={`Masukkan ${product.name} ke keranjang`}
                          className="flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#6b43a8] bg-[#f4effa] px-2.5 text-xs font-bold text-[#633e9e] transition-colors hover:bg-[#eae0f6] disabled:opacity-50"
                          disabled={isOutOfStock}
                          onClick={() => onAddToCart(product, 1)}
                          type="button"
                        >
                          <Icon name="cart" size={15} />
                          <span>Keranjang</span>
                        </button>
                        <button
                          aria-label={`Beli ${product.name} langsung`}
                          className="flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#6b43a8] px-2.5 text-xs font-bold text-white transition-colors hover:bg-[#57348f] disabled:opacity-50"
                          disabled={isOutOfStock}
                          onClick={() => onBuyNow(product, 1)}
                          type="button"
                        >
                          <Icon name="bag" size={15} />
                          <span>Beli</span>
                        </button>
                      </div>
                    </td>
                  )
                })}
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
