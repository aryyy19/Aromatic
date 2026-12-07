const iconPaths = {
  chat: <path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5H4l-2 2V11.5a9.5 9.5 0 0 1 19 0ZM7 9h10M7 13h6" />,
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
  check: <path d="m5 12.5 4.2 4.2L19 7" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  compare: (
    <>
      <path d="M16 4h4v4" />
      <path d="M4 16v4h4" />
      <path d="m20 4-6.5 6.5" />
      <path d="M4 20l6.5-6.5" />
      <path d="M16 20h4v-4" />
      <path d="M20 20 4 4" />
    </>
  ),
  eye: (
    <>
      <path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z" />
      <circle cx="12" cy="12" r="2.75" />
    </>
  ),
  eyeOff: (
    <>
      <path d="M3 3l18 18" />
      <path d="M10.6 6.2A9.7 9.7 0 0 1 12 6c6 0 9.5 6 9.5 6a16.8 16.8 0 0 1-3.3 4" />
      <path d="M6.6 6.6C4.2 8.2 2.5 12 2.5 12s3.5 6 9.5 6c1.5 0 2.9-.3 4.1-.9" />
      <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
    </>
  ),
  filter: <path d="M4 6h16l-6 7.2V19l-4-2v-3.8L4 6Z" />,
  gift: (
    <>
      <rect x="4" y="8" width="16" height="4" rx="1" />
      <path d="M5 12v7a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-7" />
      <path d="M12 8v12" />
      <path d="M12 8H8.8a2 2 0 1 1 0-4C11 4 12 8 12 8Z" />
      <path d="M12 8h3.2a2 2 0 1 0 0-4C13 4 12 8 12 8Z" />
    </>
  ),
  grid: (
    <>
      <rect x="4" y="4" width="6.5" height="6.5" rx="1.5" />
      <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5" />
      <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5" />
      <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5" />
    </>
  ),
  heart: (
    <path d="M20.4 8.6c0 5.1-8.4 9.9-8.4 9.9S3.6 13.7 3.6 8.6A4.5 4.5 0 0 1 12 6.2a4.5 4.5 0 0 1 8.4 2.4Z" />
  ),
  home: <path d="m3.5 10.5 8.5-7 8.5 7V20a1 1 0 0 1-1 1h-4.5v-6h-6v6H4.5a1 1 0 0 1-1-1v-9.5Z" />,
  image: (
    <>
      <rect x="3.5" y="4.5" width="17" height="15" rx="2.5" />
      <circle cx="8.8" cy="9.5" r="1.4" />
      <path d="m4.5 16.5 4.8-4.5 3.6 3.2 2.8-2.4 3.8 3.7" />
    </>
  ),
  login: (
    <>
      <path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4" />
      <path d="M10 16l4-4-4-4" />
      <path d="M14 12H4" />
    </>
  ),
  logout: (
    <>
      <path d="M10 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4" />
      <path d="M15 16l4-4-4-4" />
      <path d="M19 12H9" />
    </>
  ),
  mapPin: (
    <>
      <path d="M12 21s6.5-5.6 6.5-11a6.5 6.5 0 1 0-13 0c0 5.4 6.5 11 6.5 11Z" />
      <circle cx="12" cy="10" r="2.2" />
    </>
  ),
  men: (
    <>
      <circle cx="12" cy="8.5" r="3.25" />
      <path d="M6.5 20a5.5 5.5 0 0 1 11 0" />
      <path d="M9.5 14.8 12 17l2.5-2.2" />
    </>
  ),
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  minus: <path d="M6 12h12" />,
  package: (
    <>
      <path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z" />
      <path d="M12 12 20 7.5M12 12v9M12 12 4 7.5M16 5.25l-8 4.5" />
    </>
  ),
  plus: <path d="M12 6v12m-6-6h12" />,
  qrCode: (
    <>
      <path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4z" />
      <path d="M14 14h2v2h-2zM18 14h2v6h-2zM14 18h2v2h-2z" />
    </>
  ),
  search: (
    <>
      <circle cx="10.8" cy="10.8" r="6.5" />
      <path d="m15.8 15.8 4.2 4.2" />
    </>
  ),
  shield: (
    <>
      <path d="M12 3.5 5 6.5v5.3c0 4.6 3 8.1 7 9.7 4-1.6 7-5.1 7-9.7V6.5l-7-3Z" />
      <path d="m9.5 12 1.8 1.8 3.7-3.8" />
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
  trendingUp: (
    <>
      <path d="m3 17 6-6 4 4 8-8" />
      <path d="M15 7h6v6" />
    </>
  ),
  user: (
    <>
      <circle cx="12" cy="8.2" r="3.4" />
      <path d="M5.5 20a6.5 6.5 0 0 1 13 0" />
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

function Icon({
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

export default Icon
