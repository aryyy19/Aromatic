import StoreHeader from '../components/StoreHeader'
import BottomNavigation from '../components/BottomNavigation'

export default function StoreLayout({
  activeTab,
  cartCount,
  children,
  onCartOpen,
  onLoginClick,
  onProfileOpen,
  onSelectCategory,
  onTabChange,
  user,
  wishlistCount,
}) {
  return (
    <div className="min-h-screen bg-[#faf8fd] pb-24 text-[#181322] md:pb-8">
      <StoreHeader
        activeTab={activeTab}
        cartCount={cartCount}
        onCartOpen={onCartOpen}
        onLoginClick={onLoginClick}
        onProfileOpen={onProfileOpen}
        onSelectCategory={onSelectCategory}
        onTabChange={onTabChange}
        user={user}
        wishlistCount={wishlistCount}
      />

      <main className="mx-auto max-w-6xl px-4 pb-8 pt-3 sm:px-6 sm:pt-6 lg:px-8">
        <div className="rounded-3xl bg-white p-4 shadow-[0_12px_40px_rgba(99,62,158,0.06)] sm:p-6 lg:p-8">
          {children}
        </div>

        <footer className="mt-8 hidden flex-col items-center justify-between gap-4 border-t border-[#eae2f3] pt-6 text-xs text-[#6e677a] sm:flex sm:flex-row">
          <div className="flex items-center gap-2 font-extrabold tracking-tight">
            <span className="text-[#181322]">PERFUME</span>
            <span className="text-[#633e9e]">STORE</span>
          </div>
          <p>Temukan aroma khas Anda — koleksi parfum pilihan terbaik.</p>
          <span>© 2026 Perfume Store</span>
        </footer>
      </main>

      <BottomNavigation
        activeTab={activeTab}
        cartCount={cartCount}
        onCartOpen={onCartOpen}
        onTabChange={onTabChange}
        wishlistCount={wishlistCount}
      />
    </div>
  )
}
