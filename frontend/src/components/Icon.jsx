const iconPaths = {
  arrowLeft: <path d="M19 12H5m6 6-6-6 6-6" />,
  arrowRight: <path d="M5 12h14m-6-6 6 6-6 6" />,
  bag: (
    <>
      <path d="M6 8h12l1 12H5L6 8Z" />
      <path d="M9 8a3 3 0 0 1 6 0" />
    </>
  ),
  bell: (
    <>
      <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
      <path d="M10 21h4" />
    </>
  ),
  bottle: (
    <>
      <path d="M9.5 3h5" />
      <path d="M10.5 3v3.5l-3.5 3V20a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1V9.5l-3.5-3V3" />
      <path d="M8.5 13h7" />
    </>
  ),
  cart: (
    <>
      <circle cx="9" cy="20" r="1.25" fill="currentColor" stroke="none" />
      <circle cx="18" cy="20" r="1.25" fill="currentColor" stroke="none" />
      <path d="M3 4h2.5l2.2 10.5a1 1 0 0 0 1 .8h9.6a1 1 0 0 0 1-.8L21 7H6.2" />
    </>
  ),
  chevronLeft: <path d="m14.5 6.5-5 5.5 5 5.5" />,
  chevronRight: <path d="m9.5 6.5 5 5.5-5 5.5" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  gift: (
    <>
      <rect x="4" y="8" width="16" height="4" rx="1" />
      <path d="M5 12v7a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-7" />
      <path d="M12 8v12" />
      <path d="M12 8H8.8a2 2 0 1 1 0-4C11 4 12 8 12 8Z" />
      <path d="M12 8h3.2a2 2 0 1 0 0-4C13 4 12 8 12 8Z" />
    </>
  ),
  heart: (
    <path d="M20.4 8.6c0 5.1-8.4 9.9-8.4 9.9S3.6 13.7 3.6 8.6A4.5 4.5 0 0 1 12 6.2a4.5 4.5 0 0 1 8.4 2.4Z" />
  ),
  home: <path d="m3.5 10.5 8.5-7 8.5 7V20a1 1 0 0 1-1 1h-4.5v-6h-6v6H4.5a1 1 0 0 1-1-1v-9.5Z" />,
  men: (
    <>
      <circle cx="12" cy="8.5" r="3.25" />
      <path d="M6.5 20a5.5 5.5 0 0 1 11 0" />
      <path d="M9.5 14.8 12 17l2.5-2.2" />
    </>
  ),
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  minus: <path d="M6 12h12" />,
  plus: <path d="M12 6v12m-6-6h12" />,
  search: (
    <>
      <circle cx="10.8" cy="10.8" r="6.5" />
      <path d="m15.8 15.8 4.2 4.2" />
    </>
  ),
  sparkles: (
    <>
      <path d="m12 3 1.7 4.8L18.5 9.5l-4.8 1.7L12 16l-1.7-4.8L5.5 9.5l4.8-1.7L12 3Z" />
      <path d="m19 15 .8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15Z" />
    </>
  ),
  trash: (
    <>
      <path d="M4 7h16M10 11v6M14 11v6M6 7l1 13a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1l1-13M9 7V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3" />
    </>
  ),
  women: (
    <>
      <circle cx="12" cy="8.2" r="3" />
      <path d="M8.5 7.5c-.6 2.5-.8 4.5-1.5 5.8" />
      <path d="M15.5 7.5c.6 2.5.8 4.5 1.5 5.8" />
      <path d="M6.5 20a5.5 5.5 0 0 1 11 0" />
    </>
  ),
}

export default function Icon({
  className = '',
  filled = false,
  name,
  size = 20,
  strokeWidth = 1.65,
}) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      fill={filled ? 'currentColor' : 'none'}
      height={size}
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={strokeWidth}
      viewBox="0 0 24 24"
      width={size}
    >
      {iconPaths[name]}
    </svg>
  )
}
