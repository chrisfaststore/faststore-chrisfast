/**
 * REGISTRO DE SECCIONES · único punto por donde FastStore las descubre.
 *
 * La clave es el nombre que usa el CMS:
 *  - igual al de una sección nativa  → la reemplaza en toda la tienda
 *  - nombre nuevo                    → sección nueva (requiere su esquema en cms/)
 *
 * Guía de cada ejemplo: docs/EJEMPLOS.md
 */
import CallToAction from './sections/CallToAction/CallToAction'
import CustomNavbar from './sections/CustomNavbar/CustomNavbar'
import CustomProductDetails from './sections/CustomProductDetails/CustomProductDetails'
import CustomProductShelf from './sections/CustomProductShelf/CustomProductShelf'
import FakeStoreProducts from './sections/FakeStoreProducts/FakeStoreProducts'
import GeolocationModal from './sections/GeolocationModal/GeolocationModal'
import ImageHero from './sections/ImageHero/ImageHero'
import InfoSlideOver from './sections/InfoSlideOver/InfoSlideOver'
import NavbarWithLocation from './sections/NavbarWithLocation/NavbarWithLocation'
import OurStores from './sections/OurStores/OurStores'
import ProductHero from './sections/ProductHero/ProductHero'
import ProductRecommendations from './sections/ProductRecommendations/ProductRecommendations'
import RegionalCarousel from './sections/RegionalCarousel/RegionalCarousel'
import RestExamples from './sections/RestExamples/RestExamples'
import RichTextBlock from './sections/RichTextBlock/RichTextBlock'
import SalesChannelSwitcher from './sections/SalesChannelSwitcher/SalesChannelSwitcher'
import WarrantyBanner from './sections/WarrantyBanner/WarrantyBanner'

const sections = {
  // 1 · Secciones nuevas
  CallToAction,
  OurStores,
  ImageHero,
  RichText: RichTextBlock,
  AwesomeButton: InfoSlideOver,
  WarrantyBanner, // lee el producto de la página

  // 2 · Sesión del comprador
  SalesChannelSwitcher,

  // 3 · Secciones nativas extendidas
  ProductDetails: CustomProductDetails, // reemplaza la nativa
  ProductShelfChris: CustomProductShelf, // convive con la nativa
  Navbar: NavbarWithLocation, // reemplaza la nativa: agrega "Mi dirección [Lat,Lon]"
  NewNavBar: CustomNavbar,
  ProductRecommendations, // dos vitrinas nativas en una sección propia

  // 4 · Datos externos
  RestExamples, // REST interno (Master Data) y externo (TRM)
  queryExample: FakeStoreProducts,
  ProductHero,
  RegionModalChris: GeolocationModal,

  // Alias: nombres que el contenido publicado en el CMS ya usa.
  coolbox: ImageHero,
  TD: ImageHero,
  agenciaTD: RegionalCarousel,
  BootcampPartners: FakeStoreProducts,
  NewProductDetailsCustom: CustomProductDetails,
}

export default sections
