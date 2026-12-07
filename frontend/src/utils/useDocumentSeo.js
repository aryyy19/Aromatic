import { useEffect } from 'react'

const DEFAULT_SEO = {
  title: 'Aromatic — Temukan Aroma Khas Anda',
  description:
    'Temukan aroma khas Anda — koleksi parfum pilihan, kategori terkurasi, dan karakter aroma.',
  type: 'website',
  image: '/images/velvet-noir.jpg',
}

// Fungsi upsertMetaTag menangani satu langkah pada fitur terkait.
function upsertMetaTag(attribute, key, content) {
  if (!content) return
  let element = document.head.querySelector(`meta[${attribute}="${key}"]`)
  if (!element) {
    element = document.createElement('meta')
    element.setAttribute(attribute, key)
    document.head.appendChild(element)
  }
  element.setAttribute('content', content)
}

// Fungsi upsertCanonical menangani satu langkah pada fitur terkait.
function upsertCanonical(url) {
  if (!url) return
  let link = document.head.querySelector('link[rel="canonical"]')
  if (!link) {
    link = document.createElement('link')
    link.setAttribute('rel', 'canonical')
    document.head.appendChild(link)
  }
  link.setAttribute('href', url)
}

export default function useDocumentSeo({
  description,
  image,
  jsonLd,
  title,
  type = 'website',
  url,
}) {
  useEffect(() => {
    const resolvedTitle = title || DEFAULT_SEO.title
    const resolvedDescription = description || DEFAULT_SEO.description
    const resolvedUrl = url || window.location.href
    const resolvedImage = image
      ? new URL(image, window.location.origin).href
      : new URL(DEFAULT_SEO.image, window.location.origin).href

    document.title = resolvedTitle

    upsertMetaTag('name', 'description', resolvedDescription)
    upsertMetaTag('property', 'og:title', resolvedTitle)
    upsertMetaTag('property', 'og:description', resolvedDescription)
    upsertMetaTag('property', 'og:type', type)
    upsertMetaTag('property', 'og:url', resolvedUrl)
    upsertMetaTag('property', 'og:image', resolvedImage)
    upsertMetaTag('name', 'twitter:card', 'summary_large_image')
    upsertMetaTag('name', 'twitter:title', resolvedTitle)
    upsertMetaTag('name', 'twitter:description', resolvedDescription)
    upsertMetaTag('name', 'twitter:image', resolvedImage)
    upsertCanonical(resolvedUrl)

    const jsonLdId = 'dynamic-seo-jsonld'
    const existingScript = document.getElementById(jsonLdId)
    if (jsonLd) {
      const script = existingScript || document.createElement('script')
      script.id = jsonLdId
      script.type = 'application/ld+json'
      script.textContent = JSON.stringify(jsonLd)
      if (!existingScript) {
        document.head.appendChild(script)
      }
    } else if (existingScript) {
      existingScript.remove()
    }

    return () => {
      const stale = document.getElementById(jsonLdId)
      if (stale) stale.remove()
    }
  }, [description, image, jsonLd, title, type, url])
}
