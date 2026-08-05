import HeroBanner from '../components/home/HeroBanner'
import BenefitsBar from '../components/home/BenefitsBar'
import FeaturedCollections from '../components/home/FeaturedCollections'
import ProductRail from '../components/home/ProductRail'
import CategoriesStrip from '../components/home/CategoriesStrip'
import PromoBanner from '../components/home/PromoBanner'
import ReviewsSection from '../components/home/ReviewsSection'
import InstagramGallery from '../components/home/InstagramGallery'
import BrandStory from '../components/home/BrandStory'
import Newsletter from '../components/home/Newsletter'
import { PRODUCTS } from '../data/products'
import { useProductsStore } from '../store/productsStore'
import { useTranslation } from '../hooks/useTranslation'

const fallbackBestSellers = PRODUCTS.slice(0, 4)
const fallbackNewArrivals = PRODUCTS.slice(4, 8)

function HomePage() {
  const { t } = useTranslation()
  const storeProducts = useProductsStore((state) => state.products)

  const bestSellers =
    storeProducts.length > 0 ? storeProducts.slice(0, 4) : fallbackBestSellers
  const newArrivals =
    storeProducts.length > 0 ? storeProducts.slice(4, 8) : fallbackNewArrivals

  return (
    <>
      <HeroBanner />
      <BenefitsBar />
      <FeaturedCollections />
      <ProductRail
        eyebrow={t('home.bestEyebrow')}
        title={t('home.bestTitle')}
        description={t('home.bestDesc')}
        products={bestSellers}
        viewAllHref="/shop?filter=best"
      />
      <CategoriesStrip />
      <ProductRail
        eyebrow={t('home.newEyebrow')}
        title={t('home.newTitle')}
        description={t('home.newDesc')}
        products={newArrivals}
        viewAllHref="/shop?filter=new"
      />
      <PromoBanner />
      <ReviewsSection />
      <InstagramGallery />
      <BrandStory />
      <Newsletter />
    </>
  )
}

export default HomePage
