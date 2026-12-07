import StoreHeader from '../components/user/StoreHeader'
import BottomNavigation from '../components/user/BottomNavigation'
import Icon from '../components/shared/Icon'

export default function StoreFrame({
  activeTab,
  cartCount,
  children,
  compareCount = 0,
  hideBottomNav = false,
  isAdmin = false,
  isCompareActive = false,
  onCartOpen,
  onChatOpen,
  isChatActive = false,
  raiseChatButton = false,
  onCompareOpen,
  onLoginClick,
  onOpenAdmin,
  onProfileOpen,
  onTabChange,
  user,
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
        onTabChange={onTabChange}
        user={user}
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

      {!isAdmin && !isChatActive && onChatOpen && (
        <button
          type="button"
          aria-label="Buka chatbot parfum"
          title="Chatbot parfum"
          onClick={onChatOpen}
          className={`fixed right-4 z-20 flex h-14 w-14 items-center justify-center rounded-full bg-[#633e9e] text-white shadow-lg transition-colors hover:bg-[#4e2d83] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#633e9e] sm:right-6 ${raiseChatButton ? 'bottom-64 md:bottom-48' : 'bottom-28 md:bottom-12'}`}
        >
          <Icon name="chat" size={24} />
        </button>
      )}

      {!hideBottomNav && (
        <BottomNavigation
          activeTab={activeTab}
          compareCount={compareCount}
          isCompareActive={isCompareActive}
          onCompareOpen={onCompareOpen}
          onTabChange={onTabChange}
        />
      )}
    </div>
  )
}
