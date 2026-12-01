import StoreHeader from '../components/StoreHeader'
import BottomNavigation from '../components/BottomNavigation'

export default function StoreLayout({ cartCount, children, onCartOpen }) {
  return (
    <div className="min-h-screen bg-[#fcf8f2] pb-24 font-sans text-[#332820] sm:pb-0">
      <StoreHeader cartCount={cartCount} onCartOpen={onCartOpen} />
      <main
        className="mx-auto max-w-[1280px] px-4 pb-8 pt-4 sm:px-8 sm:pb-12 sm:pt-8"
        id="home"
      >
        {children}
        <footer
          className="mt-12 flex flex-col gap-4 border-t border-[#efe5db] py-8 text-sm text-[#675a4e] sm:mt-16 sm:flex-row sm:items-center sm:justify-between"
          id="about"
        >
          <a className="flex w-fit flex-col text-[#1f1b16]" href="#home">
            <span className="font-serif text-lg font-medium leading-none">FARFUME</span>
            <small className="mt-1 text-xs text-[#81766c]">Eau de parfum</small>
          </a>
          <p className="m-0">Temukan aroma yang terasa seperti dirimu.</p>
          <span>© 2026 Farfume</span>
        </footer>
      </main>
      <BottomNavigation cartCount={cartCount} onCartOpen={onCartOpen} />
    </div>
  )
}
