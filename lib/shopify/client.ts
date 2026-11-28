import {
  getShopQuery,
  getProductsQuery,
  getProductByHandleQuery,
  getCollectionsQuery,
  getCollectionByHandleQuery,
  searchProductsQuery,
  createCartMutation,
  getCartQuery,
  addToCartMutation,
  updateCartMutation,
  removeFromCartMutation,
  getFeaturedProductsQuery,
  getPageQuery,
} from './queries'
import type {
  ShopifyProduct,
  ShopifyCollection,
  ShopifyCart,
  ShopifyCartLine,
  ShopifyShop,
  ShopifyPage,
} from './types'

const domain = process.env.NEXT_PUBLIC_SHOPIFY_DOMAIN
const storefrontToken = process.env.NEXT_PUBLIC_SHOPIFY_STOREFRONT_TOKEN
const apiVersion = '2025-01'
const isConfigured = Boolean(domain && storefrontToken)

// Built-in showcase catalog so the storefront works 100% locally and on Vercel without external DB/Shopify credentials
const MOCK_PRODUCTS: ShopifyProduct[] = [
  {
    id: 'gid://shopify/Product/1',
    handle: 'monolith-technical-shell',
    title: 'Monolith Technical Shell',
    description: 'Three-layer waterproof breathable shell jacket engineered with sealed seams and articulated sleeves.',
    descriptionHtml: '<p>Three-layer waterproof breathable shell jacket engineered with sealed seams, articulated sleeves, and storm-flap hardware for year-round urban and alpine protection.</p>',
    productType: 'Outerwear',
    vendor: 'Atelier Studio',
    tags: ['outerwear', 'featured', 'new'],
    availableForSale: true,
    priceRange: {
      minVariantPrice: { amount: '340.00', currencyCode: 'USD' },
      maxVariantPrice: { amount: '340.00', currencyCode: 'USD' },
    },
    compareAtPriceRange: {
      minVariantPrice: { amount: '420.00', currencyCode: 'USD' },
      maxVariantPrice: { amount: '420.00', currencyCode: 'USD' },
    },
    featuredImage: {
      url: '/images/hero-model-1.jpeg',
      altText: 'Monolith Technical Shell',
      width: 1200,
      height: 1500,
    },
    images: {
      edges: [
        { node: { url: '/images/hero-model-1.jpeg', altText: 'Monolith Technical Shell Front', width: 1200, height: 1500 } },
        { node: { url: '/images/hero-model-2.jpeg', altText: 'Monolith Technical Shell Detail', width: 1200, height: 1500 } },
      ],
    },
    variants: {
      edges: [
        {
          node: {
            id: 'gid://shopify/ProductVariant/101',
            title: 'Obsidian / M',
            availableForSale: true,
            selectedOptions: [{ name: 'Color', value: 'Obsidian' }, { name: 'Size', value: 'M' }],
            price: { amount: '340.00', currencyCode: 'USD' },
            compareAtPrice: { amount: '420.00', currencyCode: 'USD' },
            image: { url: '/images/hero-model-1.jpeg', altText: 'Monolith Technical Shell', width: 1200, height: 1500 },
          },
        },
        {
          node: {
            id: 'gid://shopify/ProductVariant/102',
            title: 'Obsidian / L',
            availableForSale: true,
            selectedOptions: [{ name: 'Color', value: 'Obsidian' }, { name: 'Size', value: 'L' }],
            price: { amount: '340.00', currencyCode: 'USD' },
            compareAtPrice: { amount: '420.00', currencyCode: 'USD' },
            image: { url: '/images/hero-model-1.jpeg', altText: 'Monolith Technical Shell', width: 1200, height: 1500 },
          },
        },
      ],
    },
    options: [
      { id: 'opt-color-1', name: 'Color', values: ['Obsidian'] },
      { id: 'opt-size-1', name: 'Size', values: ['M', 'L'] },
    ],
    seo: {
      title: 'Monolith Technical Shell',
      description: 'Three-layer waterproof breathable shell jacket.',
    },
  },
  {
    id: 'gid://shopify/Product/2',
    handle: 'kinetic-oversized-hoodie',
    title: 'Kinetic Heavyweight Hoodie',
    description: '580gsm organic French terry hoodie with structured drop shoulders and double-lined hood.',
    descriptionHtml: '<p>Crafted from 580gsm combed organic cotton French terry, featuring a boxy architectural silhouette, rib-knit cuffs, and garment-dyed depth.</p>',
    productType: 'Apparel',
    vendor: 'Atelier Studio',
    tags: ['apparel', 'featured'],
    availableForSale: true,
    priceRange: {
      minVariantPrice: { amount: '185.00', currencyCode: 'USD' },
      maxVariantPrice: { amount: '185.00', currencyCode: 'USD' },
    },
    compareAtPriceRange: {
      minVariantPrice: { amount: '220.00', currencyCode: 'USD' },
      maxVariantPrice: { amount: '220.00', currencyCode: 'USD' },
    },
    featuredImage: {
      url: '/images/hero-model-2.jpeg',
      altText: 'Kinetic Heavyweight Hoodie',
      width: 1200,
      height: 1500,
    },
    images: {
      edges: [
        { node: { url: '/images/hero-model-2.jpeg', altText: 'Kinetic Heavyweight Hoodie', width: 1200, height: 1500 } },
        { node: { url: '/images/hero-model-1.jpeg', altText: 'Kinetic Heavyweight Hoodie Alternate', width: 1200, height: 1500 } },
      ],
    },
    variants: {
      edges: [
        {
          node: {
            id: 'gid://shopify/ProductVariant/201',
            title: 'Slate / M',
            availableForSale: true,
            selectedOptions: [{ name: 'Color', value: 'Slate' }, { name: 'Size', value: 'M' }],
            price: { amount: '185.00', currencyCode: 'USD' },
            compareAtPrice: { amount: '220.00', currencyCode: 'USD' },
            image: { url: '/images/hero-model-2.jpeg', altText: 'Kinetic Heavyweight Hoodie', width: 1200, height: 1500 },
          },
        },
      ],
    },
    options: [
      { id: 'opt-color-2', name: 'Color', values: ['Slate'] },
      { id: 'opt-size-2', name: 'Size', values: ['M'] },
    ],
    seo: {
      title: 'Kinetic Heavyweight Hoodie',
      description: '580gsm organic French terry hoodie.',
    },
  },
  {
    id: 'gid://shopify/Product/3',
    handle: 'apex-cargo-trouser',
    title: 'Apex Articulated Cargo Trouser',
    description: 'Ripstop nylon-cotton blend cargo trousers with magnetic pocket closures and adjustable ankle cuffs.',
    descriptionHtml: '<p>Engineered for unrestricted movement with articulated knee pleats, Fidlock magnetic cargo closures, and water-repellent finish.</p>',
    productType: 'Bottoms',
    vendor: 'Atelier Studio',
    tags: ['bottoms', 'featured'],
    availableForSale: true,
    priceRange: {
      minVariantPrice: { amount: '245.00', currencyCode: 'USD' },
      maxVariantPrice: { amount: '245.00', currencyCode: 'USD' },
    },
    compareAtPriceRange: {
      minVariantPrice: { amount: '245.00', currencyCode: 'USD' },
      maxVariantPrice: { amount: '245.00', currencyCode: 'USD' },
    },
    featuredImage: {
      url: '/images/hero-model-1.jpeg',
      altText: 'Apex Articulated Cargo Trouser',
      width: 1200,
      height: 1500,
    },
    images: {
      edges: [
        { node: { url: '/images/hero-model-1.jpeg', altText: 'Apex Articulated Cargo Trouser', width: 1200, height: 1500 } },
      ],
    },
    variants: {
      edges: [
        {
          node: {
            id: 'gid://shopify/ProductVariant/301',
            title: 'Carbon / 32',
            availableForSale: true,
            selectedOptions: [{ name: 'Color', value: 'Carbon' }, { name: 'Size', value: '32' }],
            price: { amount: '245.00', currencyCode: 'USD' },
            compareAtPrice: null,
            image: { url: '/images/hero-model-1.jpeg', altText: 'Apex Articulated Cargo Trouser', width: 1200, height: 1500 },
          },
        },
      ],
    },
    options: [
      { id: 'opt-color-3', name: 'Color', values: ['Carbon'] },
      { id: 'opt-size-3', name: 'Size', values: ['32'] },
    ],
    seo: {
      title: 'Apex Articulated Cargo Trouser',
      description: 'Ripstop nylon-cotton blend cargo trousers.',
    },
  },
  {
    id: 'gid://shopify/Product/4',
    handle: 'vanguard-crossbody-pack',
    title: 'Vanguard Ballistic Crossbody Pack',
    description: '1680D Cordura ballistic nylon sling pack with waterproof YKK AquaGuard zippers.',
    descriptionHtml: '<p>Modular everyday carry pack constructed with 1680D ballistic nylon, anodized aluminum hardware, and padded 14-inch tech compartment.</p>',
    productType: 'Accessories',
    vendor: 'Atelier Studio',
    tags: ['accessories', 'featured'],
    availableForSale: true,
    priceRange: {
      minVariantPrice: { amount: '160.00', currencyCode: 'USD' },
      maxVariantPrice: { amount: '160.00', currencyCode: 'USD' },
    },
    compareAtPriceRange: {
      minVariantPrice: { amount: '195.00', currencyCode: 'USD' },
      maxVariantPrice: { amount: '195.00', currencyCode: 'USD' },
    },
    featuredImage: {
      url: '/images/hero-model-2.jpeg',
      altText: 'Vanguard Ballistic Crossbody Pack',
      width: 1200,
      height: 1500,
    },
    images: {
      edges: [
        { node: { url: '/images/hero-model-2.jpeg', altText: 'Vanguard Ballistic Crossbody Pack', width: 1200, height: 1500 } },
      ],
    },
    variants: {
      edges: [
        {
          node: {
            id: 'gid://shopify/ProductVariant/401',
            title: 'Stealth Black / One Size',
            availableForSale: true,
            selectedOptions: [{ name: 'Color', value: 'Stealth Black' }],
            price: { amount: '160.00', currencyCode: 'USD' },
            compareAtPrice: { amount: '195.00', currencyCode: 'USD' },
            image: { url: '/images/hero-model-2.jpeg', altText: 'Vanguard Ballistic Crossbody Pack', width: 1200, height: 1500 },
          },
        },
      ],
    },
    options: [
      { id: 'opt-color-4', name: 'Color', values: ['Stealth Black'] },
    ],
    seo: {
      title: 'Vanguard Ballistic Crossbody Pack',
      description: '1680D Cordura ballistic nylon sling pack.',
    },
  },
]

const MOCK_COLLECTIONS: ShopifyCollection[] = [
  {
    id: 'gid://shopify/Collection/1',
    handle: 'autumn-winter-technical',
    title: 'Autumn / Winter Technical Archive',
    description: 'Precision-engineered garments combining weatherproof technical textiles with minimalist architectural form.',
    image: {
      url: '/images/hero-model-1.jpeg',
      altText: 'Autumn / Winter Technical Archive',
      width: 1200,
      height: 1500,
    },
    products: {
      edges: MOCK_PRODUCTS.map((node) => ({ node })),
    },
  },
]

const mockCartStore = new Map<string, ShopifyCart>()

function recalculateMockCart(cart: ShopifyCart): ShopifyCart {
  let totalQty = 0
  let totalCents = 0
  for (const edge of cart.lines.edges) {
    totalQty += edge.node.quantity
    totalCents += Math.round(parseFloat(edge.node.merchandise.price.amount) * 100) * edge.node.quantity
  }
  const formatted = (totalCents / 100).toFixed(2)
  cart.totalQuantity = totalQty
  cart.cost.subtotalAmount.amount = formatted
  cart.cost.totalAmount.amount = formatted
  return cart
}

async function shopifyFetch<T>({
  query,
  variables = {},
  cache = 'force-cache',
  tags,
}: {
  query: string
  variables?: Record<string, unknown>
  cache?: RequestCache
  tags?: string[]
}): Promise<T> {
  if (!domain || !storefrontToken) {
    throw new Error('Shopify domain and storefront token must be set in environment variables')
  }

  const url = `https://${domain}/api/${apiVersion}/graphql.json`

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Shopify-Storefront-Access-Token': storefrontToken,
    },
    body: JSON.stringify({ query, variables }),
    cache,
    ...(tags && { next: { tags } }),
  })

  if (!response.ok) {
    throw new Error(`Shopify API error: ${response.status}`)
  }

  const json = await response.json()

  if (json.errors) {
    throw new Error(json.errors[0]?.message || 'Unknown Shopify error')
  }

  return json.data
}

export async function getShop(): Promise<ShopifyShop> {
  if (!isConfigured) {
    return {
      name: 'Atelier Storefront',
      description: 'Technical Apparel & Contemporary Design',
      primaryDomain: { url: 'https://storefront.example.com' },
      brand: {
        logo: { image: { url: '/logo.png', altText: 'Atelier Storefront', width: 200, height: 200 } },
        slogan: 'Engineered Form & Function',
      },
    }
  }
  const data = await shopifyFetch<{ shop: ShopifyShop }>({
    query: getShopQuery,
    tags: ['shop'],
  })
  return data.shop
}

export async function getProducts(options?: {
  first?: number
  sortKey?: string
  reverse?: boolean
  query?: string
}): Promise<ShopifyProduct[]> {
  if (!isConfigured) {
    let list = [...MOCK_PRODUCTS]
    if (options?.query) {
      const q = options.query.replace(/^product_type:/i, '').toLowerCase()
      list = list.filter(
        (p) =>
          p.productType.toLowerCase().includes(q) ||
          p.title.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)
      )
    }
    if (options?.sortKey === 'PRICE') {
      list.sort((a, b) => parseFloat(a.priceRange.minVariantPrice.amount) - parseFloat(b.priceRange.minVariantPrice.amount))
    } else if (options?.sortKey === 'TITLE') {
      list.sort((a, b) => a.title.localeCompare(b.title))
    }
    if (options?.reverse) {
      list.reverse()
    }
    return list.slice(0, Math.min(options?.first ?? 20, 100))
  }
  const data = await shopifyFetch<{
    products: { edges: { node: ShopifyProduct }[] }
  }>({
    query: getProductsQuery,
    variables: {
      first: Math.min(options?.first ?? 20, 100),
      sortKey: options?.sortKey ?? 'BEST_SELLING',
      reverse: options?.reverse ?? false,
      query: options?.query,
    },
    tags: ['products'],
  })
  return data.products.edges.map((edge) => edge.node)
}

export async function getProductByHandle(
  handle: string
): Promise<ShopifyProduct | null> {
  if (!isConfigured) {
    return MOCK_PRODUCTS.find((p) => p.handle === handle) || MOCK_PRODUCTS[0] || null
  }
  const data = await shopifyFetch<{ product: ShopifyProduct | null }>({
    query: getProductByHandleQuery,
    variables: { handle },
    tags: ['products', `product-${handle}`],
  })
  return data.product
}

export async function getCollections(): Promise<ShopifyCollection[]> {
  if (!isConfigured) {
    return MOCK_COLLECTIONS
  }
  const data = await shopifyFetch<{
    collections: { edges: { node: ShopifyCollection }[] }
  }>({
    query: getCollectionsQuery,
    tags: ['collections'],
  })
  return data.collections.edges.map((edge) => edge.node)
}

export async function getCollectionByHandle(
  handle: string,
  first = 20
): Promise<ShopifyCollection | null> {
  if (!isConfigured) {
    return MOCK_COLLECTIONS.find((c) => c.handle === handle) || MOCK_COLLECTIONS[0] || null
  }
  const data = await shopifyFetch<{ collection: ShopifyCollection | null }>({
    query: getCollectionByHandleQuery,
    variables: { handle, first: Math.min(first, 100) },
    tags: ['collections', `collection-${handle}`],
  })
  return data.collection
}

export async function searchProducts(
  query: string,
  first = 20
): Promise<ShopifyProduct[]> {
  if (!isConfigured) {
    const q = query.trim().toLowerCase()
    return MOCK_PRODUCTS.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.productType.toLowerCase().includes(q)
    ).slice(0, Math.min(first, 100))
  }
  const data = await shopifyFetch<{
    search: { edges: { node: ShopifyProduct }[] }
  }>({
    query: searchProductsQuery,
    variables: { query, first: Math.min(first, 100) },
    cache: 'no-store',
  })
  return data.search.edges.map((edge) => edge.node)
}

export async function createCart(): Promise<ShopifyCart> {
  if (!isConfigured) {
    const id = 'mock-cart-showcase'
    const emptyCart: ShopifyCart = {
      id,
      checkoutUrl: '/products',
      totalQuantity: 0,
      cost: {
        totalAmount: { amount: '0.00', currencyCode: 'USD' },
        subtotalAmount: { amount: '0.00', currencyCode: 'USD' },
        totalTaxAmount: null,
      },
      lines: { edges: [] },
    }
    mockCartStore.set(id, emptyCart)
    return emptyCart
  }
  const data = await shopifyFetch<{ cartCreate: { cart: ShopifyCart } }>({
    query: createCartMutation,
    cache: 'no-store',
  })
  return data.cartCreate.cart
}

export async function getCart(cartId: string): Promise<ShopifyCart | null> {
  if (!isConfigured) {
    return mockCartStore.get(cartId) || (await createCart())
  }
  const data = await shopifyFetch<{ cart: ShopifyCart | null }>({
    query: getCartQuery,
    variables: { cartId },
    cache: 'no-store',
  })
  return data.cart
}

export async function addToCart(
  cartId: string,
  lines: { merchandiseId: string; quantity: number }[]
): Promise<ShopifyCart> {
  if (!isConfigured) {
    const cart = mockCartStore.get(cartId) || (await createCart())
    for (const item of lines) {
      let matchedProduct = MOCK_PRODUCTS[0]
      let matchedVariant = matchedProduct.variants.edges[0].node
      for (const p of MOCK_PRODUCTS) {
        const v = p.variants.edges.find((e) => e.node.id === item.merchandiseId)
        if (v) {
          matchedProduct = p
          matchedVariant = v.node
          break
        }
      }
      const existing = cart.lines.edges.find((e) => e.node.merchandise.id === matchedVariant.id)
      if (existing) {
        existing.node.quantity += item.quantity
      } else {
        const newLine: ShopifyCartLine = {
          id: `line-${matchedVariant.id}`,
          quantity: item.quantity,
          merchandise: {
            id: matchedVariant.id,
            title: matchedVariant.title,
            selectedOptions: matchedVariant.selectedOptions,
            product: {
              id: matchedProduct.id,
              handle: matchedProduct.handle,
              title: matchedProduct.title,
              featuredImage: matchedProduct.featuredImage,
            },
            price: matchedVariant.price,
            compareAtPrice: matchedVariant.compareAtPrice,
          },
        }
        cart.lines.edges.push({ node: newLine })
      }
    }
    return recalculateMockCart(cart)
  }
  const data = await shopifyFetch<{ cartLinesAdd: { cart: ShopifyCart } }>({
    query: addToCartMutation,
    variables: { cartId, lines },
    cache: 'no-store',
  })
  return data.cartLinesAdd.cart
}

export async function updateCart(
  cartId: string,
  lines: { id: string; quantity: number }[]
): Promise<ShopifyCart> {
  if (!isConfigured) {
    const cart = mockCartStore.get(cartId) || (await createCart())
    for (const upd of lines) {
      if (upd.quantity <= 0) {
        cart.lines.edges = cart.lines.edges.filter((e) => e.node.id !== upd.id)
      } else {
        const target = cart.lines.edges.find((e) => e.node.id === upd.id)
        if (target) target.node.quantity = upd.quantity
      }
    }
    return recalculateMockCart(cart)
  }
  const data = await shopifyFetch<{ cartLinesUpdate: { cart: ShopifyCart } }>({
    query: updateCartMutation,
    variables: { cartId, lines },
    cache: 'no-store',
  })
  return data.cartLinesUpdate.cart
}

export async function removeFromCart(
  cartId: string,
  lineIds: string[]
): Promise<ShopifyCart> {
  if (!isConfigured) {
    const cart = mockCartStore.get(cartId) || (await createCart())
    cart.lines.edges = cart.lines.edges.filter((e) => !lineIds.includes(e.node.id))
    return recalculateMockCart(cart)
  }
  const data = await shopifyFetch<{ cartLinesRemove: { cart: ShopifyCart } }>({
    query: removeFromCartMutation,
    variables: { cartId, lineIds },
    cache: 'no-store',
  })
  return data.cartLinesRemove.cart
}

export async function getFeaturedProducts(
  first = 8
): Promise<ShopifyProduct[]> {
  if (!isConfigured) {
    return MOCK_PRODUCTS.slice(0, Math.min(first, 100))
  }
  const data = await shopifyFetch<{
    products: { edges: { node: ShopifyProduct }[] }
  }>({
    query: getFeaturedProductsQuery,
    variables: { first: Math.min(first, 100) },
    tags: ['products', 'featured'],
  })
  return data.products.edges.map((edge) => edge.node)
}

export async function getPage(handle: string): Promise<ShopifyPage | null> {
  if (!isConfigured) {
    return {
      id: `page-${handle}`,
      handle,
      title: handle.charAt(0).toUpperCase() + handle.slice(1),
      body: `<p>Welcome to our ${handle} page.</p>`,
      bodySummary: `Welcome to our ${handle} page.`,
    }
  }
  try {
    const data = await shopifyFetch<{ page: ShopifyPage | null }>({
      query: getPageQuery,
      variables: { handle },
      tags: ['pages', `page-${handle}`],
    })
    return data.page
  } catch {
    return null
  }
}
