import StoreHeader from '../components/common/StoreHeader'
import BottomNavigation from '../components/common/BottomNavigation'

export default function StoreLayout({
  activeTab,
  cartCount,
  children,
  compareCount = 0,
  hideBottomNav = false,
  isAdmin = false,
  isCompareActive = false,
  onCartOpen,
  onCompareOpen,
  onLoginClick,
  onOpenAdmin,
  onProfileOpen,
  onSelectCategory,
  onTabChange,
  user,
  wishlistCount,
}) {
  return (
    <div
      className={`min-h-screen bg-[#faf8fd] text-[#181322] md:pb-8 ${
        hideBottomNav ? 'pb-6' : 'pb-24'
      }`}
    >
      <StoreHeader
        activeTab={activeTab}
        cartCount={cartCount}
        compareCount={compareCount}
        isAdmin={isAdmin}
        isCompareActive={isCompareActive}
        onCartOpen={onCartOpen}
        onCompareOpen={onCompareOpen}
        onLoginClick={onLoginClick}
        onOpenAdmin={onOpenAdmin}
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
            <span className="text-[#181322]">Aromatic</span>
          </div>
          <p>Temukan aroma khas Anda — koleksi parfum pilihan terbaik.</p>
          <span>© 2026 Aromatic</span>
        </footer>
      </main>

      {!hideBottomNav && (
        <BottomNavigation
          activeTab={activeTab}
          cartCount={cartCount}
          isAdmin={isAdmin}
          onCartOpen={onCartOpen}
          onOpenAdmin={onOpenAdmin}
          onTabChange={onTabChange}
          wishlistCount={wishlistCount}
        />
      )}
    </div>
  )
}
