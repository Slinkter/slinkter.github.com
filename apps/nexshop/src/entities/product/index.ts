export { FALLBACK_PRODUCTS } from "./api/fallbackCatalog";
export {
  DEFAULT_CATALOG_LIMIT,
  DUMMY_JSON_BASE_URL,
  FAKE_STORE_BASE_URL,
  createProductRepository,
  createSandboxProductRepository,
  productQueryKeys,
  productRepository,
  type SandboxRepositoryDeps,
} from "./api/productRepository";
export {
  SANDBOX_INVENTORY_KEY,
  applySandboxOverlay,
  readSandboxOverlay,
  resetSandboxOverlay,
  writeSandboxOverlay,
  type SandboxInventoryOverlay,
} from "./api/sandboxStore";
export {
  SAFE_PRODUCT_PLACEHOLDER_URL,
  dummyJsonProductSchema,
  dummyJsonResponseSchema,
  fakeStoreProductSchema,
  fakeStoreResponseSchema,
  isSafeProductImageUrl,
  normalizeDummyJsonProduct,
  normalizeFakeStoreProduct,
  productInputSchema,
  productSchema,
  safeHttpsImageUrlSchema,
  sanitizeProductImageUrl,
} from "./model/schema";
export type {
  ListProductsOptions,
  Product,
  ProductInput,
  ProductRepository,
  StockDecrementItem,
} from "./model/types";
export { ProductCard, type ProductCardProps } from "./ui/ProductCard";
