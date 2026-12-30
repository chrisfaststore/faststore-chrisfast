interface VtexTeaser {
  name: string
  effects?: { parameters?: Array<{ name: string; value: string }> }
}

// Extiende un tipo anidado (StoreOffer, dentro de StoreProduct). Aquí `root` es
// la oferta del seller que ya trajo Intelligent Search. En el carrito la oferta
// tiene otra forma y no trae teasers: por eso el `?? []`.
const teasersResolver = {
  StoreOffer: {
    teasers: (root: { teasers?: VtexTeaser[] }) =>
      (root.teasers ?? []).map(({ name, effects }) => {
        const discount = effects?.parameters?.find(
          (parameter) => parameter.name === 'PercentualDiscount'
        )

        return {
          name,
          percentualDiscount: discount ? Number(discount.value) : null,
        }
      }),
  },
}

export default teasersResolver
