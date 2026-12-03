import { existsSync } from 'fs'
import { readFile, writeFile } from 'fs/promises'
import path from 'path'
import { IGNORE_CATEGORIES, IMAGES_API_URL, LOCAL_PRODUCTS_DIR } from '@/src/lib/consts'

const productsFilePath = path.join(process.cwd(), LOCAL_PRODUCTS_DIR, 'products.json')
const productsImagesFilePath = path.join(process.cwd(), LOCAL_PRODUCTS_DIR, 'products_images.json')
const productsDetailsFilePath = path.join(process.cwd(), LOCAL_PRODUCTS_DIR, 'products_details.json')

export async function getProducts(): Promise<Product[]> {
  'use cache'

  const [products, imageIndex, subcategories] = await Promise.all([
    getProductData(),
    getProductImageData(),
    getProductSubcategoryData(),
  ])
  const subcategoriesById = new Map<number, ProductSubcategory>()

  for (const subcategory of subcategories) {
    if (!subcategoriesById.has(subcategory.id)) {
      subcategoriesById.set(subcategory.id, subcategory)
    }
  }

  return products
    .filter(({ id_subcategoria }) => !IGNORE_CATEGORIES.includes(id_subcategoria))
    .map((product) => normalizeProduct(product, imageIndex, subcategoriesById))
}

export async function getProductDetails(productId: number): Promise<ProductDetails | null> {
  'use cache'

  const productDetails = (await getProductDetailsData()).find(({ id_producto }) => id_producto === productId)

  if (!productDetails) {
    return null
  }

  const [groups, imageIndex] = await Promise.all([getCharacteristicGroupData(), getProductImageData()])
  const characteristicGroups = new Map<number, { name: string; order: number }>()

  for (const group of groups) {
    if (!characteristicGroups.has(group.id)) {
      characteristicGroups.set(group.id, { name: group.nombre, order: group.orden })
    }
  }

  return normalizeProductDetails(productDetails, characteristicGroups, imageIndex)
}

async function getProductData(): Promise<ApiProduct[]> {
  'use cache'

  const localProducts = await getLocalProducts()

  if (localProducts.length > 0) {
    return localProducts
  }

  const response = await fetch('https://static.compragamer.com/productos')

  if (!response.ok) {
    throw new Error(`Failed to fetch products: ${response.status} ${response.statusText}`)
  }

  const data: ApiProduct[] = await response.json()
  await writeLocalCache(productsFilePath, data)

  return data
}

async function getProductImageData(): Promise<ApiProductImageIndex> {
  'use cache'

  const localImages = await getLocalProductImages()

  if (Object.keys(localImages).length > 0) {
    return localImages
  }

  const response = await fetch('https://static.compragamer.com/productos_imagenes')

  if (!response.ok) {
    throw new Error(`Failed to fetch product images: ${response.status} ${response.statusText}`)
  }

  const data: ApiProductImageIndex = await response.json()
  await writeLocalCache(productsImagesFilePath, data)

  return data
}

async function getProductSubcategoryData(): Promise<ProductSubcategory[]> {
  'use cache'

  const response = await fetch('https://static.compragamer.com/categorias_sub')

  if (!response.ok) {
    throw new Error(`Failed to fetch product subcategories: ${response.status} ${response.statusText}`)
  }

  const data: ApiProductSubcategory[] = await response.json()

  return data.map(normalizeProductSubcategory)
}

async function getProductDetailsData(): Promise<ApiProductDetails[]> {
  'use cache'

  const localDetails = await getLocalProductDetails()

  if (localDetails.length > 0) {
    return localDetails
  }

  const response = await fetch('https://static.compragamer.com/productos_caracteristicas')

  if (!response.ok) {
    throw new Error(`Failed to fetch product details: ${response.status} ${response.statusText}`)
  }

  const data: ApiProductDetails[] = await response.json()
  await writeLocalCache(productsDetailsFilePath, data)

  return data
}

async function writeLocalCache(filePath: string, data: object): Promise<void> {
  if (process.env.NODE_ENV === 'production' || !existsSync(path.dirname(filePath))) {
    return
  }

  await writeFile(filePath, JSON.stringify(data, null, 2), 'utf8')
}

async function getCharacteristicGroupData(): Promise<ApiCharacteristicGroup[]> {
  'use cache'

  const response = await fetch('https://static.compragamer.com/armado/agrupadores_campos')

  if (!response.ok) {
    throw new Error(`Failed to fetch characteristic groups: ${response.status} ${response.statusText}`)
  }

  return response.json()
}

async function getLocalProducts(): Promise<ApiProduct[]> {
  'use cache'

  if (process.env.NODE_ENV === 'production') {
    return []
  }

  if (!existsSync(productsFilePath)) {
    return []
  }

  const jsonData = await readFile(productsFilePath, 'utf8')
  const objectData: ApiProduct[] = JSON.parse(jsonData)

  return objectData
}

async function getLocalProductImages(): Promise<ApiProductImageIndex> {
  'use cache'

  if (process.env.NODE_ENV === 'production') {
    return {}
  }

  if (!existsSync(productsImagesFilePath)) {
    return {}
  }

  const jsonData = await readFile(productsImagesFilePath, 'utf8')
  const objectData: ApiProductImageIndex = JSON.parse(jsonData)

  return objectData
}

async function getLocalProductDetails(): Promise<ApiProductDetails[]> {
  'use cache'

  if (process.env.NODE_ENV === 'production') {
    return []
  }

  if (!existsSync(productsDetailsFilePath)) {
    return []
  }

  const jsonData = await readFile(productsDetailsFilePath, 'utf8')
  const objectData: ApiProductDetails[] = JSON.parse(jsonData)

  return objectData
}

function normalizeProduct(
  product: ApiProduct,
  imageIndex: ApiProductImageIndex,
  subcategoriesById: ReadonlyMap<number, ProductSubcategory>,
): Product {
  const productImages = imageIndex[String(product.id_producto)]
  const imageData = productImages?.imagenes ?? []
  const integratorImages = productImages?.integradores?.flatMap(({ imagenes }) => imagenes) ?? []
  const metadataImages = product.imagenes ?? []
  const images: ProductImage[] = metadataImages.map((metadata) => {
    const image = imageData.find(({ orden }) => orden === metadata.orden)

    return {
      name: metadata.nombre,
      productImageId: metadata.id_producto_imagen,
      order: metadata.orden,
      url: image ? `${IMAGES_API_URL}${image.path}` : undefined,
    }
  })

  const knownOrders = new Set(metadataImages.map(({ orden }) => orden))

  for (const image of imageData) {
    if (!knownOrders.has(image.orden)) {
      images.push({
        order: image.orden,
        url: `${IMAGES_API_URL}${image.path}`,
      })
    }
  }

  const knownImageUrls = new Set(images.flatMap(({ url }) => (url ? [url] : [])))

  for (const image of integratorImages) {
    const url = `${IMAGES_API_URL}${image.path}`

    if (!knownImageUrls.has(url)) {
      images.push({
        order: image.orden,
        url,
      })
      knownImageUrls.add(url)
    }
  }

  return {
    id: product.id_producto,
    coins: product.coins,
    forcedCoins: product.coins_forzada,
    saleCoins: product.coins_sale,
    featured: product.destacado,
    name: product.nombre,
    categoryId: product.id_categoria,
    subcategoryId: product.id_subcategoria,
    subcategory: subcategoriesById.get(product.id_subcategoria) ?? null,
    brandId: product.id_marca,
    listPriceCoefficient: product.coeficiente_precio_lista,
    specialPrice: product.precioEspecial,
    priceWithoutTax: product.precio_sin_impuestos,
    listPriceWithoutTax: product.precio_lista_sin_impuestos,
    listPrice: product.precioLista,
    previousListPrice: product.precioListaAnterior,
    previousSpecialPrice: product.precioEspecialAnterior,
    images,
    isSellable: product.vendible === 1,
    stock: product.stock,
    code: product.codigo,
    sale: product.sale,
    primaryCodes: product.codigo_principal,
    warrantyMonths: product.garantia,
    officialWarrantyMonths: product.garantia_oficial,
    mercadoLibreSearchTerm: product.busca_en_ml,
    vatRate: product.iva,
    importExciseTax: product.impuesto_interno_importacion,
    comboSpecialPrice: product.precioEspecialCombo,
    comboListPrice: product.precioListaCombo,
    defectLevelId: product.id_nivel_falla,
    defectDescription: product.descripcion_falla,
    defectType: product.tipo_falla,
    promotions: product.promocion.map((promotion) => ({
      id: promotion.id,
      softwareName: promotion.nombre_soft,
      specificLink: promotion.link_especifico,
      quantity: promotion.cantidad,
      products: promotion.productos,
    })),
    isOutlet: product.es_outlet,
    visibleOnlyInAtpc: product.visible_solo_en_ATPC,
    visibleOnlyInCombo: product.visible_solo_en_combo,
  }
}

function normalizeProductSubcategory(subcategory: ApiProductSubcategory): ProductSubcategory {
  return {
    id: subcategory.id,
    name: subcategory.nombre,
  }
}

function normalizeProductDetails(
  productDetails: ApiProductDetails,
  characteristicGroups: ReadonlyMap<number, { name: string; order: number }>,
  imageIndex: ApiProductImageIndex,
): ProductDetails {
  return {
    productId: productDetails.id_producto,
    description: productDetails.descripcion?.descripcion ?? null,
    includedProducts: (productDetails.incluidos ?? []).map((includedProduct) => ({
      id: includedProduct.id_incluido,
      name: includedProduct.nombre,
      quantity: includedProduct.cantidad,
      imageUrl: getIncludedProductImageUrl(includedProduct, imageIndex),
    })),
    characteristics: (productDetails.caracteristicas ?? []).map((characteristic) => ({
      id: characteristic.id,
      label: characteristic.etiqueta,
      value: characteristic.valor,
      units: characteristic.unidades,
      groupId: characteristic.id_agrupador,
      groupName: characteristicGroups.get(characteristic.id_agrupador)?.name ?? `Grupo ${characteristic.id_agrupador}`,
      categoryOrder: characteristicGroups.get(characteristic.id_agrupador)?.order ?? Number.MAX_SAFE_INTEGER,
      type: characteristic.tipo,
      groupOrder: characteristic.ondenAgrupador,
    })),
  }
}

function getIncludedProductImageUrl(
  includedProduct: ApiIncludedProduct,
  imageIndex: ApiProductImageIndex,
): string | null {
  const productImages = imageIndex[String(includedProduct.id_incluido)]
  const indexedImages = productImages?.imagenes ?? []

  for (const metadata of includedProduct.imagen ?? []) {
    const image = indexedImages.find(({ orden }) => orden === metadata.orden)

    if (image) {
      return `${IMAGES_API_URL}${image.path}`
    }
  }

  const fallbackImage =
    indexedImages[0] ?? productImages?.integradores?.flatMap(({ imagenes }) => imagenes)[0]

  return fallbackImage ? `${IMAGES_API_URL}${fallbackImage.path}` : null
}

interface ApiProduct {
  id_producto: number
  coins: number
  coins_forzada: number
  coins_sale: number
  destacado: number
  nombre: string
  id_categoria: number
  id_subcategoria: number
  id_marca: number
  coeficiente_precio_lista: number
  precioEspecial: number
  precio_sin_impuestos: number
  precio_lista_sin_impuestos: number
  precioLista: number
  precioListaAnterior: number | null
  precioEspecialAnterior: number | null
  imagenes:
    | {
        nombre: string
        id_producto_imagen: number
        orden: number
      }[]
    | null
  vendible: number
  stock: number
  codigo: string
  sale: boolean
  codigo_principal: string[] | null
  garantia: number
  garantia_oficial: number
  busca_en_ml: string
  iva: number
  impuesto_interno_importacion: number
  precioEspecialCombo: number | null
  precioListaCombo: number | null
  id_nivel_falla: number | null
  descripcion_falla: string | null
  tipo_falla: string | null
  promocion: {
    id?: number
    nombre_soft?: string
    link_especifico?: string
    cantidad?: number
    productos?: null
  }[]
  es_outlet: boolean
  visible_solo_en_ATPC: boolean
  visible_solo_en_combo: boolean
}

interface ApiProductDetails {
  id_producto: number
  descripcion: {
    titulo: string
    descripcion: string
    mostrar_texto_outlet: boolean
  } | null
  caracteristicas:
    | {
        id: number
        etiqueta: string
        valor: string
        unidades: string
        id_agrupador: number
        tipo: string
        ondenAgrupador: number
      }[]
    | null
  incluidos: ApiIncludedProduct[] | null
}

interface ApiIncludedProduct {
  id_incluido: number
  nombre: string
  cantidad: number
  imagen:
    | {
        nombre: number
        id_producto_imagen: string
        orden: number
      }[]
    | null
}

interface ApiCharacteristicGroup {
  id: number
  nombre: string
  urlImagen: string | null
  orden: number
}

interface ApiProductSubcategory {
  id: number
  nombre: string
  id_agrupador: string
  imagen: string
  sub_cate_oculto_ponderado: string
  banners_sub_categorias: {
    id: number
    id_sub_cate: number
    descripcion: string
    nombre: string
    nombre_tablet: string
    nombre_mobile: string
    estado: number
    fecha_lanzamiento: null
    fecha_vencimiento: null
  }[]
  orden: null
}

interface ApiProductImageIndex {
  [productId: string]: {
    imagenes: {
      path: string
      orden: number
    }[]
    integradores: {
      id_integrador: number
      imagenes: {
        path: string
        orden: number
      }[]
    }[]
  }
}

export interface ProductImage {
  name?: string
  productImageId?: number
  order: number
  url?: string
}

export interface ProductSubcategory {
  id: number
  name: string
}

export interface ProductCharacteristic {
  id: number
  label: string
  value: string
  units: string
  groupId: number
  groupName: string
  categoryOrder: number
  type: string
  groupOrder: number
}

export interface ProductDetails {
  productId: number
  description: string | null
  includedProducts: {
    id: number
    name: string
    quantity: number
    imageUrl: string | null
  }[]
  characteristics: ProductCharacteristic[]
}

export interface Product {
  id: number
  coins: number
  forcedCoins: number
  saleCoins: number
  featured: number
  name: string
  categoryId: number
  subcategoryId: number
  subcategory: ProductSubcategory | null
  brandId: number
  listPriceCoefficient: number
  specialPrice: number
  priceWithoutTax: number
  listPriceWithoutTax: number
  listPrice: number
  previousListPrice: number | null
  previousSpecialPrice: number | null
  images: ProductImage[]
  isSellable: boolean
  stock: number
  code: string
  sale: boolean
  primaryCodes: string[] | null
  warrantyMonths: number
  officialWarrantyMonths: number
  mercadoLibreSearchTerm: string
  vatRate: number
  importExciseTax: number
  comboSpecialPrice: number | null
  comboListPrice: number | null
  defectLevelId: number | null
  defectDescription: string | null
  defectType: string | null
  promotions: {
    id?: number
    softwareName?: string
    specificLink?: string
    quantity?: number
    products?: null
  }[]
  isOutlet: boolean
  visibleOnlyInAtpc: boolean
  visibleOnlyInCombo: boolean
}
