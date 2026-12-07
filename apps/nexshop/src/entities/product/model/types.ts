/** Producto normalizado del dominio NexShop. */
export interface Product {
  id: string;
  title: string;
  description: string;
  price: number;
  discountPercentage: number;
  rating: number;
  stock: number;
  brand: string;
  category: string;
  thumbnail: string;
  images: string[];
  active: boolean;
  tags: string[];
}

/** Datos de entrada para crear o editar un producto desde administración. */
export interface ProductInput {
  title: string;
  description: string;
  price: number;
  stock: number;
  category: string;
  brand?: string;
  thumbnail: string;
  images?: string[];
  discountPercentage?: number;
  rating?: number;
  active?: boolean;
  tags?: string[];
}

/** Opciones de consulta para listar el catálogo. */
export interface ListProductsOptions {
  includeInactive?: boolean;
  signal?: AbortSignal;
}

/** Ajuste de stock a descontar tras una compra. */
export interface StockDecrementItem {
  productId: string;
  quantity: number;
}

/** Contrato intercambiable de repositorio de productos (Sandbox o Firebase). */
export interface ProductRepository {
  listProducts(options?: ListProductsOptions): Promise<Product[]>;
  getProductById(id: string, signal?: AbortSignal): Promise<Product | null>;
  listCategories(signal?: AbortSignal): Promise<string[]>;
  createProduct(input: ProductInput): Promise<Product>;
  updateProduct(id: string, patch: Partial<ProductInput>): Promise<Product>;
  toggleProductActive(id: string): Promise<Product>;
  deleteProduct(id: string): Promise<void>;
  decrementStock(items: StockDecrementItem[]): Promise<void>;
}
