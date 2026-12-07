import { useMemo, useState } from 'react'
import { useProducts } from '../../utils/ProductContext'
import Icon from '../../components/admin/AdminIcon'
import formatPrice from '../../components/admin/formatPrice'
import ProductImage from '../../components/user/catalog/ProductImage'
import {
  enrichProduct,
  getGenderLabel,
} from '../../utils/catalogData'
import useDocumentSeo from '../../utils/useDocumentSeo'

const AI_PREFERENCE_PRESETS = [
  { id: 'serbaguna harian', label: 'Serbaguna' },
  { id: 'kerja siang', label: 'Kerja / Siang' },
  { id: 'malam dan kencan', label: 'Malam / Kencan' },
  { id: 'hemat best value', label: 'Hemat' },
  { id: 'hadiah spesial', label: 'Hadiah' },
]

export default function ComparePage({
  catalogProducts = [],
  compareNotice,
  compareProducts = [],
  isAdmin = false,
  onAddToCart,
  onBack,
  onBuyNow,
  onClearCompare,
  onProductOpen,
  onRemoveCompare,
  onToggleCompare,
}) {
  const productApi = useProducts()
  const [onlyDifferences, setOnlyDifferences] = useState(false)
  const [selectedToAdd, setSelectedToAdd] = useState('')
  const [aiPreference, setAiPreference] = useState('serbaguna harian')
  const [aiResult, setAiResult] = useState(null)
  const [aiError, setAiError] = useState('')
  const [isAiLoading, setIsAiLoading] = useState(false)

  useDocumentSeo({
    title:
      compareProducts.length > 0
        ? `Bandingkan ${compareProducts.map((p) => p.name).join(' vs ')} | Aromatic`
        : 'Bandingkan Parfum | Aromatic',
    description:
      'Bandingkan spesifikasi parfum, harga, volume, konsentrasi, dan karakter aroma serta dapatkan rekomendasi AI Gemini di Aromatic.',
  })

  const availableCatalog = useMemo(() => {
    const comparedIds = new Set(compareProducts.map((item) => item.id))
    return catalogProducts.filter((item) => !comparedIds.has(item.id))
  }, [catalogProducts, compareProducts])

  const enrichedItems = useMemo(
    () => compareProducts.map((item) => enrichProduct(item)),
    [compareProducts],
  )

  const currentAiKey = useMemo(
    () =>
      `${enrichedItems
        .map((item) => `${item.id}:${item.price}`)
        .sort()
        .join(',')}|${aiPreference.trim().toLowerCase()}`,
    [aiPreference, enrichedItems],
  )

  const activeAiRecommendation =
    aiResult && aiResult.key === currentAiKey ? aiResult.data : null

  const recommendedProduct = useMemo(() => {
    if (!activeAiRecommendation) return null
    return (
      enrichedItems.find(
        (item) =>
          Number(item.id) ===
          Number(activeAiRecommendation.recommended_product_id),
      ) || null
    )
  }, [activeAiRecommendation, enrichedItems])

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
        key: 'description',
        label: 'Deskripsi',
        getRaw: (p) => p.description || '—',
        render: (p) => (
          <p className="line-clamp-3 text-xs leading-relaxed text-[#5c5568]">
            {p.description || '—'}
          </p>
        ),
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

  // Fungsi handleQuickAdd menangani satu langkah pada fitur terkait.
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

  // Fungsi handleRequestAiRecommendation menangani satu langkah pada fitur terkait.
async function handleRequestAiRecommendation() {
    if (enrichedItems.length < 2 || isAiLoading) return
    setIsAiLoading(true)
    setAiError('')

    try {
      const data = await productApi.getCompareAiRecommendation(enrichedItems, aiPreference)
      setAiResult({
        key: currentAiKey,
        data,
      })
    } catch (error) {
      setAiError(error.message)
    } finally {
      setIsAiLoading(false)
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
              Bandingkan 2 parfum secara berdampingan ({enrichedItems.length}/2 dipilih)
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

      {/* Quick Product Picker when < 2 products */}
      {enrichedItems.length < 2 && availableCatalog.length > 0 && (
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
                {enrichedItems.length === 1
                  ? 'Pilih parfum kedua untuk dibandingkan…'
                  : 'Pilih parfum untuk ditambahkan ke perbandingan…'}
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

      {/* Gemini AI Recommendation Panel (Shown when >= 2 products selected) */}
      {enrichedItems.length >= 2 && (
        <section
          aria-label="Rekomendasi AI Gemini"
          className="rounded-3xl border border-[#e3d5f5] bg-gradient-to-br from-[#faf8fd] via-[#f4edfb] to-[#ede2f8] p-5 shadow-[0_8px_24px_rgba(99,62,158,0.08)]"
        >
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1 text-[11px] font-extrabold tracking-wider text-[#633e9e] uppercase">
                <Icon name="sparkles" size={13} />
                <span>Rekomendasi AI</span>
              </div>
              <h2 className="text-base font-extrabold text-[#181322] sm:text-lg">
                Bingung pilih yang mana? Minta saran singkat AI
              </h2>
              <p className="text-xs text-[#6e677a]">
                Pilih kebutuhan pemakaian Anda — hanya mengirim JSON ringkas & di-cache untuk menghemat token Gemini.
              </p>
            </div>

            <button
              className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-2xl bg-[#6b43a8] px-5 text-xs font-bold tracking-wider text-white uppercase shadow-[0_8px_20px_rgba(107,67,168,0.25)] transition-all hover:bg-[#57348f] disabled:cursor-not-allowed disabled:opacity-60"
              disabled={isAiLoading}
              onClick={handleRequestAiRecommendation}
              type="button"
            >
              <Icon name="sparkles" size={15} />
              <span>
                {isAiLoading
                  ? 'Menganalisis…'
                  : activeAiRecommendation
                    ? 'Analisis Ulang'
                    : 'Dapatkan Rekomendasi AI'}
              </span>
            </button>
          </div>

          {/* Preference Chips & Custom Description Input */}
          <div className="mt-4 space-y-2.5">
            <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-1">
              {AI_PREFERENCE_PRESETS.map((preset) => {
                const active = aiPreference === preset.id
                return (
                  <button
                    className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-bold transition-colors ${
                      active
                        ? 'bg-[#181322] text-white'
                        : 'bg-white/90 text-[#5c5568] hover:bg-white hover:text-[#181322]'
                    }`}
                    key={preset.id}
                    onClick={() => setAiPreference(preset.id)}
                    type="button"
                  >
                    {preset.label}
                  </button>
                )
              })}
            </div>

            <label className="block text-[11px] font-bold tracking-wide text-[#4c435c] uppercase">
              Deskripsi Kebutuhan Anda (Opsional)
              <input
                aria-label="Deskripsi kebutuhan Anda"
                className="mt-1.5 h-10 w-full rounded-xl border border-[#e3d7f3] bg-white px-3.5 text-xs font-normal normal-case text-[#181322] placeholder-[#8c839b] outline-none focus:border-[#633e9e] sm:text-sm"
                maxLength={120}
                onChange={(event) => setAiPreference(event.target.value)}
                placeholder="Contoh: Untuk kerja di ruangan AC, suka aroma segar tidak terlalu manis"
                type="text"
                value={aiPreference}
              />
            </label>
          </div>

          {aiError && (
            <p
              className="mt-3 rounded-xl border border-[#f1c4cd] bg-[#fdf2f4] px-3.5 py-2.5 text-xs font-semibold text-[#b42c47]"
              role="alert"
            >
              {aiError}
            </p>
          )}

          {activeAiRecommendation && recommendedProduct && (
            <div className="mt-4 flex flex-col justify-between gap-4 rounded-2xl border border-[#dfd2ef] bg-white p-4 sm:flex-row sm:items-center">
              <div className="flex items-start gap-3.5">
                <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-[#f4effa]">
                  <ProductImage product={recommendedProduct} />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-[#633e9e] px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-white uppercase">
                      {activeAiRecommendation.badge || 'Pilihan AI'}
                    </span>
                    <strong className="text-sm font-extrabold text-[#181322]">
                      {recommendedProduct.name}
                    </strong>
                    <span className="text-xs font-extrabold text-[#633e9e]">
                      {formatPrice(recommendedProduct.price)}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#4c435c] sm:text-sm">
                    {activeAiRecommendation.summary}
                  </p>
                  <p className="mt-1 text-[10px] font-semibold text-[#8c839b]">
                    {activeAiRecommendation.source === 'gemini'
                      ? `Gemini AI (${activeAiRecommendation.model || 'gemini'})${
                          activeAiRecommendation.cached
                            ? ' • Cache (0 token)'
                            : activeAiRecommendation.token_usage?.total_tokens
                              ? ` • ${activeAiRecommendation.token_usage.total_tokens} token`
                              : ''
                        }`
                      : `Mode lokal cepat (${
                          activeAiRecommendation.fallback_reason ||
                          'isi GEMINI_API_KEY di backend/.env untuk respons Gemini AI'
                        })`}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 gap-2">
                <button
                  className="h-10 rounded-xl border border-[#e3d7f3] bg-[#faf7fd] px-3.5 text-xs font-bold text-[#181322] transition-colors hover:bg-[#f0e6fa]"
                  onClick={() => onProductOpen(recommendedProduct)}
                  type="button"
                >
                  Detail
                </button>
                {!isAdmin && (
                  <button
                    className="h-10 rounded-xl bg-[#6b43a8] px-4 text-xs font-bold text-white transition-colors hover:bg-[#57348f] disabled:opacity-50"
                    disabled={Number(recommendedProduct.stock) < 1}
                    onClick={() => onBuyNow(recommendedProduct, 1)}
                    type="button"
                  >
                    Beli
                  </button>
                )}
              </div>
            </div>
          )}
        </section>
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
                {enrichedItems.map((product) => {
                  const isRecommended =
                    recommendedProduct &&
                    Number(recommendedProduct.id) === Number(product.id)
                  return (
                    <th className="min-w-[190px] p-4 align-top" key={product.id}>
                      <div
                        className={`relative rounded-2xl border bg-white p-3 ${
                          isRecommended
                            ? 'border-[#633e9e] ring-2 ring-[#633e9e]/15'
                            : 'border-[#efeaf5]'
                        }`}
                      >
                        {isRecommended && (
                          <span className="absolute left-2.5 top-2.5 z-10 rounded-full bg-[#633e9e] px-2.5 py-0.5 text-[10px] font-bold text-white shadow-xs">
                            Pilihan AI
                          </span>
                        )}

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
                  )
                })}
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
              {!isAdmin && (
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
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
