export default function NoteIllustration({ type }) {
  if (type === 'top') {
    return (
      <svg aria-hidden="true" className="h-9 w-9 shrink-0" viewBox="0 0 40 40" fill="none">
        <path
          d="M19 16c-4.5-6-11-5-11-5s-.5 6 5.5 9.5"
          fill="#85B865"
          stroke="#4C7A34"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <path d="M11 13.5c3 1.5 5 3.5 6.5 5.5" stroke="#4C7A34" strokeWidth="1.1" strokeLinecap="round" />
        <ellipse cx="23.5" cy="24" rx="8.5" ry="7.2" transform="rotate(-12 23.5 24)" fill="#F3C74A" stroke="#C99824" strokeWidth="1.2" />
        <ellipse cx="21" cy="21.5" rx="2.5" ry="1.4" transform="rotate(-25 21 21.5)" fill="#FBE595" />
      </svg>
    )
  }

  if (type === 'heart') {
    return (
      <svg aria-hidden="true" className="h-9 w-9 shrink-0" viewBox="0 0 40 40" fill="none">
        <path d="M20 33V17" stroke="#5E8C4A" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M20 26c-4 0-6-2.5-6-2.5s2.5-1.5 6 .5" fill="#7FB069" />
        <circle cx="20" cy="14" r="3.4" fill="#9E74D1" />
        <circle cx="15.5" cy="16.5" r="3.2" fill="#B994E6" />
        <circle cx="24.5" cy="16.5" r="3.2" fill="#B994E6" />
        <circle cx="16.8" cy="11.2" r="2.8" fill="#C9A8F0" />
        <circle cx="23.2" cy="11.2" r="2.8" fill="#C9A8F0" />
        <circle cx="20" cy="15" r="1.8" fill="#5D3794" />
      </svg>
    )
  }

  return (
    <svg aria-hidden="true" className="h-9 w-9 shrink-0" viewBox="0 0 40 40" fill="none">
      <path d="M12 29c4-3 10-7.5 16-14" stroke="#6E4B32" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M14.5 29.5c4.5-2 9-4 13-9" stroke="#8C6244" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="15" cy="18" r="3.2" fill="#F2E4C8" stroke="#C5A97C" strokeWidth="1" />
      <circle cx="19.5" cy="15.5" r="2.8" fill="#FAF1DF" stroke="#C5A97C" strokeWidth="1" />
      <circle cx="18.5" cy="20.5" r="2.6" fill="#EBD7B1" stroke="#C5A97C" strokeWidth="1" />
      <circle cx="17.2" cy="17.8" r="1.3" fill="#B78B4E" />
    </svg>
  )
}
