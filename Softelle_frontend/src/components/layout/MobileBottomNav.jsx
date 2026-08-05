import { NavLink } from 'react-router-dom'
import { Home, LayoutGrid, Heart, ShoppingBag, User } from 'lucide-react'
import { useWishlistStore, selectWishlistCount } from '../../store/wishlistStore'
import { useCartStore, selectItemCount } from '../../store/cartStore'
import { useUiStore } from '../../store/uiStore'
import { useTranslation } from '../../hooks/useTranslation'

function MobileBottomNav() {
  const { t } = useTranslation()
  const wishlistCount = useWishlistStore(selectWishlistCount)
  const cartCount = useCartStore(selectItemCount)
  const openCart = useUiStore((state) => state.openCart)
  const openWishlist = useUiStore((state) => state.openWishlist)

  const badge = (count) =>
    count > 0 && (
      <span className="absolute -top-0.5 -right-2 grid min-w-4 place-items-center rounded-full bg-blush-dark px-1 text-[0.55rem] font-medium text-white rtl:-left-2 rtl:right-auto">
        {count}
      </span>
    )

  const itemClasses = ({ isActive }) =>
    `relative flex flex-col items-center gap-1 py-2.5 text-[0.6rem] font-medium tracking-[0.08em] uppercase transition-colors duration-300 ${
      isActive ? 'text-blush-dark' : 'text-ink/55'
    }`

  return (
    <nav
      aria-label={t('common.mobileNav')}
      className="fixed inset-x-0 bottom-0 z-40 border-t border-ink/8 bg-ivory/95 backdrop-blur-md lg:hidden"
    >
      <div className="grid grid-cols-5">
        <NavLink to="/" className={itemClasses}>
          <Home size={20} />
          {t('mobileNav.home')}
        </NavLink>
        <NavLink to="/shop" className={itemClasses}>
          <LayoutGrid size={20} />
          {t('mobileNav.shop')}
        </NavLink>
        <NavLink to="/wishlist" className={itemClasses} onClick={openWishlist}>
          <Heart size={20} />
          {badge(wishlistCount)}
          {t('nav.wishlist')}
        </NavLink>
        <NavLink to="/cart" className={itemClasses} onClick={openCart}>
          <ShoppingBag size={20} />
          {badge(cartCount)}
          {t('mobileNav.bag')}
        </NavLink>
        <NavLink to="/account" className={itemClasses}>
          <User size={20} />
          {t('nav.account')}
        </NavLink>
      </div>
    </nav>
  )
}

export default MobileBottomNav
