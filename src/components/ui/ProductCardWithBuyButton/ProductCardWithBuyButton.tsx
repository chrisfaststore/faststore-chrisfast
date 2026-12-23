import NextLink from 'next/link'
import {
  ProductCard,
  ProductCardContent,
  ProductCardImage,
} from '@faststore/ui'
import type { ProductSummary_ProductFragment } from '@faststore/core/api'
import {
  Image_unstable as Image,
  useBuyButton_unstable as useBuyButton,
  useFormattedPrice_unstable as useFormattedPrice,
  useProductLink_unstable as useProductLink,
} from '@faststore/core/experimental'

interface Props {
  product: ProductSummary_ProductFragment
  index: number
  bordered?: boolean
  showDiscountBadge?: boolean
}

/** Tarjeta con compra directa, usando el carrito real de FastStore. */
export default function ProductCardWithBuyButton({
  product,
  index,
  bordered = true,
  showDiscountBadge = true,
}: Props) {
  const {
    id,
    sku,
    gtin,
    name,
    brand,
    image,
    isVariantOf,
    unitMultiplier,
    additionalProperty,
    offers: { lowPrice, offers },
  } = product
  const offer = offers[0]
  const outOfStock = offer.availability !== 'https://schema.org/InStock'

  const { onClick } = useBuyButton({
    id,
    price: offer.price,
    priceWithTaxes: offer.priceWithTaxes,
    listPrice: offer.listPrice,
    listPriceWithTaxes: offer.listPriceWithTaxes,
    priceToken: offer.priceToken,
    seller: offer.seller,
    quantity: 1,
    itemOffered: {
      sku,
      gtin,
      name,
      brand,
      image,
      isVariantOf,
      unitMultiplier,
      additionalProperty,
    },
  })

  const linkProps = {
    ...useProductLink({ product, selectedOffer: 0, index }),
    as: NextLink,
    passHref: true,
    legacyBehavior: false,
    prefetch: false,
  }

  return (
    <ProductCard
      bordered={bordered}
      outOfStock={outOfStock}
      data-fs-product-card-sku={sku}
    >
      <ProductCardImage aspectRatio={1}>
        <Image
          src={image[0]?.url ?? ''}
          alt={image[0]?.alternateName ?? ''}
          width={360}
          height={360}
          sizes="(max-width: 768px) 42vw, 30vw"
          loading="lazy"
        />
      </ProductCardImage>
      <ProductCardContent
        title={isVariantOf.name}
        price={{
          value: lowPrice,
          listPrice: offer.listPrice,
          formatter: useFormattedPrice,
        }}
        outOfStock={outOfStock}
        outOfStockLabel="Agotado"
        showDiscountBadge={showDiscountBadge && lowPrice < offer.listPrice}
        linkProps={linkProps}
        buttonLabel="Comprar ahora"
        onButtonClick={onClick}
      />
    </ProductCard>
  )
}
