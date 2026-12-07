import { useContext, useEffect, useRef, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import ProductCard from './catalog/ProductCard'
import ComparisonTable from './ComparisonTable'
import Icon from '../shared/Icon'
import { useProducts } from '../../utils/ProductContext'
import { ChatContext } from '../../utils/ChatContext'
import useDocumentSeo from '../../utils/useDocumentSeo'
import { useAuth } from '../../utils/AuthContext'
import { readChatHistory, saveChatHistory } from '../../utils/chatStorage'

const suggestions = ['Parfum apa saja yang tersedia?', 'Rekomendasikan parfum untuk sehari-hari']

export default function ChatWorkspace({ initialCompare = false, compareProducts = [], onToggleCompare, onRemoveCompare }) {
  const { getProductsPage } = useProducts()
  const { askQuestion } = useContext(ChatContext)
  const { user } = useAuth()
  const [isCompare, setIsCompare] = useState(initialCompare)
  const [slots, setSlots] = useState(() => [compareProducts[0] || null, compareProducts[1] || null])
  const [picker, setPicker] = useState(null)
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [messages, setMessages] = useState(() => readChatHistory(user?.id))
  const [question, setQuestion] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [failedQuestion, setFailedQuestion] = useState('')
  const endRef = useRef(null)
  const inputRef = useRef(null)
  const searchRef = useRef(null)
  const dialogRef = useRef(null)
  const requestRef = useRef(null)
  const slotRefs = useRef([])
  useDocumentSeo({ title: 'Asisten Parfum | Aromatic', description: 'Tanya rekomendasi, cek stok, dan bandingkan parfum bersama asisten Aromatic.' })

  const productsQuery = useQuery({
    queryKey: ['products', 'chat-picker', search, page],
    queryFn: ({ signal }) => getProductsPage({ search, page, per_page: 12 }, signal),
    enabled: picker !== null,
  })
  const products = productsQuery.data?.data || []
  const selected = isCompare ? slots.filter(Boolean) : []
  const needsProducts = isCompare && selected.length !== 2

  useEffect(() => {
    if (!busy) saveChatHistory(user?.id, messages)
  }, [user?.id, messages, busy])

  useEffect(() => {
    const input = inputRef.current
    if (!input) return
    input.style.height = 'auto'
    input.style.height = Math.min(input.scrollHeight, 144) + 'px'
  }, [question])

  useEffect(() => {
    const conversation = endRef.current?.parentElement
    conversation?.scrollTo({ top: conversation.scrollHeight, behavior: 'smooth' })
  }, [messages, busy, isCompare])
  useEffect(() => {
    if (picker === null) return
    dialogRef.current?.showModal()
    searchRef.current?.focus()
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = previousOverflow }
  }, [picker])
  useEffect(() => () => requestRef.current?.abort(), [])

  function closePicker() {
    const index = picker
    dialogRef.current?.close()
    setPicker(null)
    slotRefs.current[index]?.focus()
  }

  function chooseProduct(product) {
    const previous = slots[picker]
    if (previous?.id !== product.id) {
      if (previous) onRemoveCompare?.(previous.id)
      if (!compareProducts.some((item) => item.id === product.id)) onToggleCompare?.(product)
      setSlots((current) => current.map((item, index) => index === picker ? product : item))
    }
    closePicker()
    inputRef.current?.focus()
  }

  function removeProduct(index) {
    onRemoveCompare?.(slots[index].id)
    setSlots((current) => current.map((item, slot) => slot === index ? null : item))
  }

  function finishComparison() {
    slots.filter(Boolean).forEach((product) => onRemoveCompare?.(product.id))
    setSlots([null, null])
    setIsCompare(false)
    inputRef.current?.focus()
  }

  async function sendMessage(text = question) {
    const value = text.trim()
    if (!value || busy || needsProducts) return
    const history = messages.slice(-12).map(({ role, text: content, products }) => ({ role, text: (products?.length ? 'Produk pada pesan ini: ' + products.join(', ') + '\n' + content : content).slice(0, 4000) }))
    // Riwayat tersimpan dapat dimulai dengan jawaban AI setelah dipotong menjadi lima pesan.
    while (history[0]?.role === 'assistant') history.shift()
    const productNames = selected.map((product) => product.name)
    setError('')
    setFailedQuestion('')
    setQuestion('')
    setBusy(true)
    setMessages((current) => [...current, { role: 'user', text: value, products: productNames }])
    const controller = new AbortController()
    requestRef.current = controller
    try {
      const response = await askQuestion({
        question: value,
        product_ids: selected.map((product) => product.id),
        history,
      }, controller.signal)
      setMessages((current) => [...current, { role: 'assistant', text: response.answer, comparison: response.comparison }])
    } catch (failure) {
      if (controller.signal.aborted) return
      setMessages((current) => current.slice(0, -1))
      setQuestion(value)
      setFailedQuestion(value)
      setError(failure.message || 'Pesan gagal dikirim. Silakan coba lagi.')
    } finally {
      if (!controller.signal.aborted) setBusy(false)
    }
  }

  return (
    <div className="mx-auto flex h-[calc(100dvh_-_13rem)] min-h-80 max-h-[56rem] w-full max-w-3xl flex-col md:h-[calc(100dvh_-_14rem)]">
      <header className="mb-3 shrink-0">
        <h1 className="text-2xl font-bold text-[#181322]">Asisten parfum</h1>
        <p className="mt-2 text-sm leading-relaxed text-[#6e677a]">Cari rekomendasi, tanya stok, atau bandingkan parfum dalam satu percakapan.</p>
      </header>

      {picker !== null && (
        <dialog ref={dialogRef} aria-labelledby="product-picker-title" onCancel={(event) => { event.preventDefault(); closePicker() }} onClick={(event) => { if (event.target === event.currentTarget) closePicker() }} className="fixed inset-0 m-auto max-h-[80dvh] w-[calc(100%_-_2rem)] max-w-md overflow-y-auto rounded-2xl border border-[#dfd2ef] bg-white p-0 text-[#181322] shadow-xl backdrop:bg-black/40">
          <div className="p-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 id="product-picker-title" className="text-sm font-semibold">Pilih produk {picker + 1}</h2>
            <button onClick={closePicker} className="rounded px-2 py-1 text-sm text-[#633e9e]">Tutup</button>
          </div>
          <input ref={searchRef} aria-label="Cari nama atau merek parfum" placeholder="Cari nama atau merek parfum..." value={search} onChange={(event) => { setSearch(event.target.value); setPage(1) }} className="mb-4 w-full rounded-xl border border-[#e4ddeb] px-3 py-2.5 text-sm outline-none focus:border-[#633e9e]" />
          {productsQuery.isLoading ? <p role="status" className="py-6 text-center text-sm text-[#7c7488]">Memuat produk...</p> : productsQuery.isError ? (
            <div role="alert" className="py-4 text-sm"><p>{productsQuery.error.message}</p><button className="mt-2 text-[#633e9e]" onClick={() => productsQuery.refetch()}>Coba lagi</button></div>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-2 min-[400px]:grid-cols-2">
                {products.filter((product) => product.id !== slots[1 - picker]?.id).map((product) => <ProductCard compact key={product.id} product={product} onOpen={chooseProduct} />)}
              </div>
              {products.filter((product) => product.id !== slots[1 - picker]?.id).length === 0 && <p className="py-6 text-center text-sm text-[#7c7488]">Tidak ada produk yang bisa dipilih.</p>}
              <div className="mt-4 flex items-center justify-between text-sm">
                <button disabled={page === 1} className="rounded px-2 py-1 text-[#633e9e] disabled:opacity-40" onClick={() => setPage((value) => value - 1)}>Sebelumnya</button>
                <span className="text-xs text-[#7c7488]">Halaman {page}</span>
                <button disabled={!productsQuery.data?.links?.next} className="rounded px-2 py-1 text-[#633e9e] disabled:opacity-40" onClick={() => setPage((value) => value + 1)}>Berikutnya</button>
              </div>
            </>
          )}
          </div>
        </dialog>
      )}

      <section aria-label="Percakapan dengan asisten" className="flex min-h-0 flex-1 flex-col overflow-hidden bg-white">
        <div className="min-h-0 flex-1 space-y-6 overflow-y-auto overscroll-contain px-2 py-5 sm:px-4" role="log" aria-live="polite" aria-relevant="additions">
          {messages.length === 0 && (
            <div className="py-4">
              <p className="text-sm font-semibold text-[#181322]">{isCompare ? 'Apa yang ingin kamu bandingkan?' : 'Ada yang ingin kamu tanyakan?'}</p>
              <p className="mt-2 text-sm leading-relaxed text-[#6e677a]">{isCompare ? 'Pilih dua produk di dekat kolom pesan, lalu ketik pertanyaan. Misalnya: mana yang lebih cocok untuk bekerja?' : 'Tanyakan koleksi yang tersedia atau ceritakan kebutuhanmu untuk mendapatkan rekomendasi.'}</p>
              {!isCompare && <div className="mt-4 flex flex-wrap gap-2">
                {suggestions.map((text) => <button key={text} disabled={busy} onClick={() => sendMessage(text)} className="rounded-xl border border-[#e9e4ee] px-3 py-2 text-left text-xs text-[#633e9e] hover:bg-[#faf7fd] disabled:opacity-50">{text}</button>)}
              </div>}
            </div>
          )}
          {messages.map((message, index) => (
            <div key={index} className={message.role === 'user' ? 'ml-auto max-w-[90%] rounded-2xl bg-[#f3edf9] px-4 py-3' : 'min-w-0 py-1'}>
              <p className="mb-1 text-xs font-semibold text-[#7c7488]">{message.role === 'user' ? 'Kamu' : 'Aromatic'}</p>
              {message.products?.length > 0 && <p className="mb-2 text-xs text-[#7c7488]">{message.products.join(' / ')}</p>}
              {message.role === 'assistant' && <ComparisonTable comparison={message.comparison} />}
              <p className="whitespace-pre-wrap break-words text-sm leading-7 text-[#302939]">{message.text}</p>
            </div>
          ))}
          {busy && <p role="status" className="text-sm text-[#7c7488]">Asisten sedang menyiapkan jawaban...</p>}
          <div ref={endRef} />
        </div>
      <section aria-label="Tulis pesan dan pilih produk" className="flex max-h-[70%] min-h-0 shrink-0 flex-col bg-white pt-3">
        <div className="flex min-h-0 flex-col overflow-hidden rounded-2xl border border-[#dfd8e8] bg-[#faf9fc] shadow-sm focus-within:border-[#b9a2d3]">
        {error && <div role="alert" className="mx-4 mb-3 rounded-xl bg-red-50 p-3 text-sm text-red-700"><p>{error}</p>{failedQuestion && <button onClick={() => sendMessage(failedQuestion)} className="mt-2 font-semibold underline">Coba lagi</button>}</div>}
      {isCompare && <section id="compare-products" aria-label="Produk untuk dibandingkan" className="mx-3 mt-3 max-h-[25dvh] min-h-0 overflow-y-auto border-b border-[#e9e4ee] pb-3 sm:mx-4">
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="text-sm font-semibold text-[#181322]">Bandingkan parfum</h2>
          <button type="button" disabled={busy} onClick={finishComparison} className="rounded px-1 py-1 text-xs font-semibold text-[#633e9e] disabled:opacity-50">Selesai membandingkan</button>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {slots.map((product, index) => (
            <div key={index} className="min-w-0">
              {product ? (
                <ProductCard compact product={product} disabled={busy} openButtonRef={(element) => { slotRefs.current[index] = element }} onRemove={() => removeProduct(index)} onOpen={() => { setPicker(index); setSearch(''); setPage(1) }} />
              ) : (
                <button
                  ref={(element) => { slotRefs.current[index] = element }}
                  className="flex min-h-20 w-full flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-[#d8cce5] bg-white p-3 text-xs text-[#633e9e] transition hover:bg-[#f3edf9] disabled:opacity-50"
                  disabled={busy}
                  onClick={() => { setPicker(index); setSearch(''); setPage(1) }}
                >
                  <span aria-hidden="true" className="text-2xl font-light">+</span>
                  Pilih produk {index + 1}
                </button>
              )}
            </div>
          ))}
        </div>
      </section>}

        <form onSubmit={(event) => { event.preventDefault(); sendMessage() }} className="shrink-0 space-y-3 p-3 sm:p-4">
          <textarea ref={inputRef} aria-label="Pesan untuk asisten" placeholder={isCompare ? 'Apa yang ingin kamu bandingkan?' : 'Tanya tentang parfum...'} value={question} maxLength={2000} rows={1} disabled={busy} onChange={(event) => setQuestion(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) { event.preventDefault(); sendMessage() } }} className="block max-h-36 min-h-10 w-full resize-none bg-transparent px-1 py-2 text-sm leading-6 text-[#302939] outline-none disabled:opacity-50" />
          <div className="flex items-center justify-between gap-3">
            {!isCompare ? <button type="button" disabled={busy} aria-expanded={isCompare} aria-controls="compare-products" onClick={() => setIsCompare(true)} className="inline-flex items-center gap-2 rounded-full border border-[#dfd8e8] bg-white px-3 py-2 text-xs font-medium text-[#633e9e] hover:bg-[#f3edf9] disabled:opacity-50"><Icon name="compare" size={15} />Bandingkan parfum</button> : <span className="text-xs text-[#7c7488]">{selected.length}/2 produk dipilih</span>}
            <button type="submit" disabled={busy || needsProducts || !question.trim()} className="inline-flex h-10 shrink-0 items-center gap-2 rounded-full bg-[#633e9e] px-4 text-xs font-semibold text-white hover:bg-[#4e2d83] disabled:opacity-40">Kirim<Icon name="arrowRight" size={16} /></button>
          </div>
        </form>
        </div>
      <p className="shrink-0 px-3 pt-2 text-center text-[11px] text-[#8a8293]">{needsProducts ? 'Pilih dua produk untuk mulai membandingkan.' : 'Jawaban AI mengacu pada informasi produk yang tersedia di toko.'}</p>
      </section>
      </section>
    </div>
  )
}
