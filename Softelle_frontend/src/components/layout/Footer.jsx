import { Link } from 'react-router-dom'
import { FOOTER_LINKS } from '../../constants/navigation'
import { useTranslation } from '../../hooks/useTranslation'

const SOCIALS = [
  {
    label: 'Instagram',
    href: 'https://instagram.com',
    path: 'M12 2c2.72 0 3.06.01 4.12.06 1.06.05 1.79.22 2.43.47.66.26 1.22.6 1.77 1.15.55.55.9 1.11 1.15 1.77.25.64.42 1.37.47 2.43.05 1.06.06 1.4.06 4.12s-.01 3.06-.06 4.12c-.05 1.06-.22 1.79-.47 2.43a4.9 4.9 0 0 1-1.15 1.77c-.55.55-1.11.9-1.77 1.15-.64.25-1.37.42-2.43.47-1.06.05-1.4.06-4.12.06s-3.06-.01-4.12-.06c-1.06-.05-1.79-.22-2.43-.47a4.9 4.9 0 0 1-1.77-1.15 4.9 4.9 0 0 1-1.15-1.77c-.25-.64-.42-1.37-.47-2.43C2.01 15.06 2 14.72 2 12s.01-3.06.06-4.12c.05-1.06.22-1.79.47-2.43.26-.66.6-1.22 1.15-1.77A4.9 4.9 0 0 1 5.45 2.53c.64-.25 1.37-.42 2.43-.47C8.94 2.01 9.28 2 12 2m0 1.8c-2.67 0-2.99.01-4.04.06-.98.04-1.51.21-1.86.35-.47.18-.8.4-1.15.75-.35.35-.57.68-.75 1.15-.14.35-.31.88-.35 1.86-.05 1.05-.06 1.37-.06 4.04s.01 2.99.06 4.04c.04.98.21 1.51.35 1.86.18.47.4.8.75 1.15.35.35.68.57 1.15.75.35.14.88.31 1.86.35 1.05.05 1.37.06 4.04.06s2.99-.01 4.04-.06c.98-.04 1.51-.21 1.86-.35.47-.18.8-.4 1.15-.75.35-.35.57-.68.75-1.15.14-.35.31-.88.35-1.86.05-1.05.06-1.37.06-4.04s-.01-2.99-.06-4.04c-.04-.98-.21-1.51-.35-1.86a3.1 3.1 0 0 0-.75-1.15 3.1 3.1 0 0 0-1.15-.75c-.35-.14-.88-.31-1.86-.35-1.05-.05-1.37-.06-4.04-.06m0 3.06a5.14 5.14 0 1 1 0 10.28 5.14 5.14 0 0 1 0-10.28M12 16.2a4.2 4.2 0 1 0 0-8.4 4.2 4.2 0 0 0 0 8.4m5.36-9.9a1.2 1.2 0 1 1 0 2.4 1.2 1.2 0 0 1 0-2.4',
  },
  {
    label: 'Facebook',
    href: 'https://facebook.com',
    path: 'M14 9h3l-1 4h-2v8h-4v-8H7V9h3V6.5C10 4.57 11.08 3 13.5 3H16v4h-1.5c-.9 0-1.5.3-1.5 1.33V9z',
  },
  {
    label: 'Twitter',
    href: 'https://x.com',
    path: 'M18.24 2.25h3.31l-7.23 8.26 8.5 11.24h-6.66l-5.21-6.82-5.97 6.82H1.66l7.73-8.84L1.25 2.25h6.83l4.71 6.23 5.45-6.23zm-1.16 17.52h1.83L7.08 4.13H5.12l11.96 15.64z',
  },
  {
    label: 'YouTube',
    href: 'https://youtube.com',
    path: 'M23.5 6.19a3.02 3.02 0 0 0-2.12-2.14C19.5 3.55 12 3.55 12 3.55s-7.5 0-9.38.5A3.02 3.02 0 0 0 .5 6.19C0 8.07 0 12 0 12s0 3.93.5 5.81a3.02 3.02 0 0 0 2.12 2.14c1.88.5 9.38.5 9.38.5s7.5 0 9.38-.5a3.02 3.02 0 0 0 2.12-2.14C24 15.93 24 12 24 12s0-3.93-.5-5.81zM9.55 15.57V8.43L15.82 12l-6.27 3.57z',
  },
]

const HEADING_KEYS = { Shop: 'footer.shop', Help: 'footer.help', Company: 'footer.company' }

const LINK_KEYS = {
  'New Arrivals': 'footer.newArrivals',
  'Best Sellers': 'footer.bestSellers',
  Sleepwear: 'footer.sleepwear',
  'Satin Robes': 'footer.satinRobes',
  Loungewear: 'footer.loungewear',
  'Gift Cards': 'footer.giftCards',
  FAQ: 'footer.faq',
  'Shipping & Delivery': 'footer.shippingDelivery',
  'Returns & Exchanges': 'footer.returnsExchanges',
  'Size Guide': 'footer.sizeGuide',
  'Order Tracking': 'footer.orderTracking',
  'Contact Us': 'footer.contactUs',
  'About Us': 'footer.aboutUs',
  'Our Story': 'footer.ourStory',
  Careers: 'footer.careers',
  'Privacy Policy': 'footer.privacyPolicy',
  'Terms & Conditions': 'footer.termsConditions',
}

function Footer() {
  const { t } = useTranslation()

  return (
    <footer className="mt-24 bg-ink text-ivory">
      <div className="container-luxe grid grid-cols-2 gap-10 py-16 md:grid-cols-4 lg:gap-16">
        <div className="col-span-2 flex flex-col gap-5 md:col-span-4 lg:col-span-1">
          <Link
            to="/"
            className="font-display text-2xl font-medium tracking-[0.22em]"
          >
            SOFTELLE
          </Link>
          <p className="max-w-xs text-sm font-light leading-relaxed text-ivory/60">
            {t('footer.tagline')}
          </p>
          <div className="flex gap-3">
            {SOCIALS.map(({ label, href, path }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noreferrer"
                aria-label={label}
                className="grid size-10 place-items-center rounded-full border border-ivory/20 text-ivory/80 transition-all duration-300 hover:border-blush hover:bg-blush hover:text-white"
              >
                <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d={path} />
                </svg>
              </a>
            ))}
          </div>
        </div>

        {Object.entries(FOOTER_LINKS).map(([title, links]) => (
          <div key={title} className="flex flex-col gap-4">
            <h3 className="text-xs font-medium uppercase tracking-[0.26em] text-ivory/40">
              {t(HEADING_KEYS[title])}
            </h3>
            <ul className="flex flex-col gap-2.5">
              {links.map((link) => (
                <li key={link.label}>
                  <Link
                    to={link.href}
                    className="text-sm font-light text-ivory/75 transition-colors duration-300 hover:text-blush"
                  >
                    {t(LINK_KEYS[link.label])}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="border-t border-ivory/10">
        <div className="container-luxe flex flex-col items-center justify-between gap-3 py-6 text-xs font-light text-ivory/45 sm:flex-row">
          <p>{t('footer.rights', { year: new Date().getFullYear() })}</p>
          <p className="flex items-center gap-2">
            <span className="tracking-[0.2em] uppercase">Visa</span>
            <span className="tracking-[0.2em] uppercase">Mastercard</span>
            <span className="tracking-[0.2em] uppercase">COD</span>
          </p>
        </div>
      </div>
    </footer>
  )
}

export default Footer
