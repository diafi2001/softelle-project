import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { Search, User, Heart, ShoppingBag, Menu } from 'lucide-react'
import { NAV_LINKS } from '../../constants/navigation'
import { useCartStore, selectItemCount } from '../../store/cartStore'
import { useWishlistStore, selectWishlistCount } from '../../store/wishlistStore'
import { useAuthStore, selectCurrentUser } from '../../store/authStore'
import { useUiStore } from '../../store/uiStore'
import { useTranslation } from '../../hooks/useTranslation'
import { formatMoney } from '../../utils/money'
import { usePublicSettingsStore, selectPublicSettings } from '../../store/settingsStore'
import LanguageSwitcher from '../ui/LanguageSwitcher'
import MobileNav from './MobileNav'

const LINK_KEYS = {
  'New In': 'nav.newIn',
  Sleepwear: 'nav.sleepwear',
  Robes: 'nav.robes',
  Loungewear: 'nav.loungewear',
  Sale: 'nav.sale',
}

function Navbar() {
  const { t } = useTranslation()
  const [menuOpen, setMenuOpen] = useState(false)
  const cartCount = useCartStore(selectItemCount)
  const wishlistCount = useWishlistStore(selectWishlistCount)
  const currentUser = useAuthStore(selectCurrentUser)
  const openCart = useUiStore((state) => state.openCart)
  const toggleWishlist = useUiStore((state) => state.toggleWishlist)
  const openSearch = useUiStore((state) => state.openSearch)

  const userInitial = currentUser
    ? `${currentUser.firstName?.[0] ?? ''}${currentUser.lastName?.[0] ?? ''}`
        .trim()
        .toUpperCase()
    : null

  const iconButton =
    'relative grid size-10 place-items-center rounded-full transition-colors duration-300 hover:bg-ivory-deep'

  const shipping = usePublicSettingsStore(selectPublicSettings)?.shipping
  const threshold = shipping
    ? formatMoney(shipping.freeThreshold, undefined, { digits: 0 })
    : null

  const countBadge = (count) =>
    count > 0 && (
      <span className="absolute -top-0.5 -right-0.5 grid size-5 place-items-center rounded-full bg-blush-dark text-[0.6rem] font-medium text-white rtl:-left-0.5 rtl:right-auto">
        {count}
      </span>
    )

  return (
    <header className="sticky top-0 z-40">
      <div className="bg-ink text-center text-ivory">
        {threshold && (
          <p className="container-luxe py-2 text-[0.7rem] font-light tracking-[0.2em] uppercase">
            {t('nav.announcement', { threshold })}
          </p>
        )}
      </div>

      <nav className="border-b border-ink/5 bg-ivory/90 backdrop-blur-md">
        <div className="container-luxe flex h-16 items-center justify-between gap-4 lg:h-20">
          <div className="flex flex-1 items-center lg:flex-none">
            <button
              type="button"
              aria-label={t('nav.openMenu')}
              className="grid size-10 place-items-center rounded-full transition-colors hover:bg-ivory-deep lg:hidden"
              onClick={() => setMenuOpen(true)}
            >
              <Menu size={20} />
            </button>
            <Link
              to="/"
              className="font-display px-2 text-2xl font-medium tracking-[0.22em] text-ink"
              aria-label={t('nav.brandHome')}
            >
              SOFTELLE
            </Link>
          </div>

          <ul className="hidden flex-1 items-center justify-center gap-8 lg:flex">
            {NAV_LINKS.map((link) => (
              <li key={link.label}>
                <NavLink
                  to={link.href}
                  className={({ isActive }) =>
                    `text-[0.78rem] font-medium tracking-[0.18em] uppercase transition-colors duration-300 hover:text-blush-dark ${
                      isActive ? 'text-blush-dark' : 'text-ink'
                    }`
                  }
                >
                  {t(LINK_KEYS[link.label])}
                </NavLink>
              </li>
            ))}
          </ul>

          <div className="flex flex-1 items-center justify-end gap-1">
            <div className="hidden sm:block">
              <LanguageSwitcher />
            </div>
            <button
              type="button"
              aria-label={t('nav.search')}
              onClick={openSearch}
              className={iconButton}
            >
              <Search size={19} />
            </button>
            <Link
              to="/account"
              aria-label={t('nav.account')}
              className={`${iconButton} hidden sm:grid`}
            >
              {userInitial ? (
                <span className="grid size-8 place-items-center rounded-full bg-ink text-[0.7rem] font-medium text-ivory">
                  {userInitial}
                </span>
              ) : (
                <User size={19} />
              )}
            </Link>
            <button
              type="button"
              aria-label={t('nav.wishlist')}
              className={`${iconButton} hidden sm:grid`}
              onClick={toggleWishlist}
            >
              <Heart size={19} />
              {countBadge(wishlistCount)}
            </button>
            <button
              type="button"
              aria-label={t('nav.openBag')}
              onClick={openCart}
              className={iconButton}
            >
              <ShoppingBag size={19} />
              {countBadge(cartCount)}
            </button>
          </div>
        </div>
      </nav>

      <MobileNav open={menuOpen} onClose={() => setMenuOpen(false)} />
    </header>
  )
}

export default Navbar
