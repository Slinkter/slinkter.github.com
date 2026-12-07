import { useId, useMemo, useState, type FormEvent } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertTriangle,
  Box,
  ClipboardList,
  Edit3,
  Eye,
  EyeOff,
  Lock,
  Plus,
  ShieldCheck,
  Trash2,
  X,
} from "lucide-react";
import { Link } from "react-router-dom";
import {
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  EmptyState,
  ErrorState,
  Input,
  Skeleton,
  StateBoundary,
} from "@portfolio/ui";
import {
  ALLOWED_ORDER_TRANSITIONS,
  getOrderStatusLabel,
  getOrderStatusTone,
  useOrderStore,
  type OrderStatus,
} from "@/entities/order";
import {
  productQueryKeys,
  productRepository,
  sanitizeProductImageUrl,
  type Product,
  type ProductInput,
} from "@/entities/product";
import {
  createAdminProduct,
  deleteAdminProduct,
  getAdminDashboardMetrics,
  resolveAdminAccess,
  toggleAdminProductActive,
  transitionAdminOrderStatus,
  updateAdminProduct,
  type AdminProductFieldErrors,
} from "@/features/admin-inventory";
import { formatCategoryLabel, formatCurrency, formatDateTime } from "@/shared";

type AdminTab = "inventory" | "orders";

interface ProductFormState {
  title: string;
  description: string;
  price: string;
  stock: string;
  category: string;
  brand: string;
  thumbnail: string;
}

const EMPTY_PRODUCT_FORM: ProductFormState = {
  title: "",
  description: "",
  price: "",
  stock: "10",
  category: "sunglasses",
  brand: "NexShop",
  thumbnail: "",
};

export function AdminPage() {
  const queryClient = useQueryClient();
  const baseId = useId();
  const access = resolveAdminAccess();

  const orders = useOrderStore((state) => state.orders);

  const [activeTab, setActiveTab] = useState<AdminTab>("inventory");
  const [searchTerm, setSearchTerm] = useState("");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [formState, setFormState] =
    useState<ProductFormState>(EMPTY_PRODUCT_FORM);
  const [formErrors, setFormErrors] = useState<AdminProductFieldErrors>({});
  const [deletingProduct, setDeletingProduct] = useState<Product | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const {
    data: products = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: productQueryKeys.list(true),
    queryFn: ({ signal }) =>
      productRepository.listProducts({ includeInactive: true, signal }),
    enabled: access.allowed,
  });

  const metrics = useMemo(
    () => getAdminDashboardMetrics(products, orders),
    [products, orders],
  );

  const filteredProducts = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    if (!query) return products;
    return products.filter((item) =>
      `${item.title} ${item.category} ${item.brand}`
        .toLowerCase()
        .includes(query),
    );
  }, [products, searchTerm]);

  if (!access.allowed) {
    return (
      <div className="mx-auto max-w-2xl py-8">
        <Card className="p-6">
          <div className="flex flex-col items-center text-center">
            <div className="mb-3 rounded-full bg-danger/10 p-3 text-danger-content">
              <Lock className="size-7" aria-hidden="true" />
            </div>
            <Badge tone="danger" className="mb-2">
              {access.badgeLabel}
            </Badge>
            <h1 className="font-display text-2xl font-bold text-content">
              {access.noticeTitle}
            </h1>
            <p className="mt-2 max-w-lg text-sm text-content-muted">
              {access.noticeDescription}
            </p>
            <Link
              to="/"
              className="mt-5 inline-flex min-h-11 items-center justify-center rounded-control bg-primary px-4 py-2 text-sm font-medium text-on-primary hover:bg-primary-hover"
            >
              Regresar al catálogo
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  const openCreateForm = () => {
    setEditingProduct(null);
    setFormState(EMPTY_PRODUCT_FORM);
    setFormErrors({});
    setIsFormOpen(true);
  };

  const openEditForm = (product: Product) => {
    setEditingProduct(product);
    setFormState({
      title: product.title,
      description: product.description,
      price: String(product.price),
      stock: String(product.stock),
      category: product.category,
      brand: product.brand,
      thumbnail: product.thumbnail,
    });
    setFormErrors({});
    setIsFormOpen(true);
  };

  const closeForm = () => {
    setIsFormOpen(false);
    setEditingProduct(null);
    setFormErrors({});
  };

  const handleSaveProduct = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormErrors({});

    const payload: ProductInput = {
      title: formState.title,
      description: formState.description,
      price: Number(formState.price),
      stock: Number(formState.stock),
      category: formState.category,
      brand: formState.brand || "NexShop",
      thumbnail: formState.thumbnail,
    };

    const result = editingProduct
      ? await updateAdminProduct(editingProduct.id, payload)
      : await createAdminProduct(payload);

    if (!result.ok) {
      setFormErrors(result.errors);
      return;
    }

    await queryClient.invalidateQueries({ queryKey: productQueryKeys.all });
    setFeedback(
      editingProduct
        ? `Producto "${result.product.title}" actualizado.`
        : `Producto "${result.product.title}" creado en el inventario.`,
    );
    closeForm();
  };

  const handleToggleActive = async (product: Product) => {
    const updated = await toggleAdminProductActive(product.id);
    await queryClient.invalidateQueries({ queryKey: productQueryKeys.all });
    setFeedback(
      updated.active
        ? `"${updated.title}" ahora está visible en el catálogo.`
        : `"${updated.title}" fue ocultado del catálogo.`,
    );
  };

  const handleConfirmDelete = async () => {
    if (!deletingProduct) return;
    const title = deletingProduct.title;
    await deleteAdminProduct(deletingProduct.id);
    setDeletingProduct(null);
    await queryClient.invalidateQueries({ queryKey: productQueryKeys.all });
    setFeedback(`Producto "${title}" eliminado del inventario.`);
  };

  const handleTransitionOrder = (orderId: string, nextStatus: OrderStatus) => {
    const result = transitionAdminOrderStatus(orderId, nextStatus);
    if (!result.ok) {
      setFeedback(result.error);
      return;
    }
    setFeedback(
      `Pedido ${orderId} actualizado a "${getOrderStatusLabel(nextStatus)}".`,
    );
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-display text-3xl font-bold tracking-tight text-content">
              Panel de Administración
            </h1>
            <Badge tone={access.mode === "sandbox" ? "warning" : "success"}>
              <ShieldCheck className="size-3.5" aria-hidden="true" />
              {access.badgeLabel}
            </Badge>
          </div>
          <p className="text-sm text-content-muted">
            Gestión de inventario CRUD validado con Zod v4 y control del ciclo
            de vida de pedidos.
          </p>
        </div>

        <Button onClick={openCreateForm}>
          <Plus className="size-4" aria-hidden="true" />
          <span>Nuevo producto</span>
        </Button>
      </header>

      <div
        role="note"
        className="flex items-start gap-3 rounded-card border border-line bg-warning/15 p-4 text-sm text-content"
      >
        <AlertTriangle
          className="mt-0.5 size-5 shrink-0 text-warning"
          aria-hidden="true"
        />
        <div>
          <p className="font-semibold text-content">{access.noticeTitle}</p>
          <p className="mt-0.5 text-xs text-content-muted sm:text-sm">
            {access.noticeDescription}
          </p>
        </div>
      </div>

      {feedback && (
        <div
          role="status"
          aria-live="polite"
          className="flex items-center justify-between gap-3 rounded-control border border-line bg-surface-elevated px-4 py-3 text-sm text-content"
        >
          <span>{feedback}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            aria-label="Cerrar notificación"
            className="cursor-pointer text-content-muted hover:text-content"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>
      )}

      <section
        aria-label="Indicadores clave del inventario y pedidos"
        className="grid grid-cols-2 gap-4 lg:grid-cols-4"
      >
        <Card className="p-4">
          <p className="text-xs font-medium text-content-muted">
            Productos activos
          </p>
          <p className="mt-1 font-display text-2xl font-bold text-content tabular-nums">
            {metrics.activeProducts} / {metrics.totalProducts}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-content-muted">
            Stock bajo (≤ 5)
          </p>
          <p className="mt-1 font-display text-2xl font-bold text-content tabular-nums">
            {metrics.lowStockProducts}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-content-muted">
            Pedidos totales
          </p>
          <p className="mt-1 font-display text-2xl font-bold text-content tabular-nums">
            {metrics.totalOrders}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium text-content-muted">
            Ingresos simulados
          </p>
          <p className="mt-1 font-display text-2xl font-bold text-content tabular-nums">
            {formatCurrency(metrics.grossRevenue)}
          </p>
        </Card>
      </section>

      <div
        role="tablist"
        aria-label="Secciones de administración"
        className="flex gap-2 border-b border-line pb-2"
      >
        <Button
          role="tab"
          aria-selected={activeTab === "inventory"}
          variant={activeTab === "inventory" ? "primary" : "ghost"}
          size="sm"
          onClick={() => setActiveTab("inventory")}
        >
          <Box className="size-4" aria-hidden="true" />
          <span>Inventario ({products.length})</span>
        </Button>

        <Button
          role="tab"
          aria-selected={activeTab === "orders"}
          variant={activeTab === "orders" ? "primary" : "ghost"}
          size="sm"
          onClick={() => setActiveTab("orders")}
        >
          <ClipboardList className="size-4" aria-hidden="true" />
          <span>Pedidos ({orders.length})</span>
        </Button>
      </div>

      {activeTab === "inventory" ? (
        <section aria-label="Gestión de inventario" className="space-y-4">
          <div className="max-w-md">
            <Input
              id={`${baseId}-admin-search`}
              label="Filtrar inventario"
              placeholder="Buscar producto, categoría o marca..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />
          </div>

          <StateBoundary
            isLoading={isLoading}
            isError={isError}
            isEmpty={!isLoading && !isError && filteredProducts.length === 0}
            loadingFallback={
              <div className="space-y-3">
                {Array.from({ length: 4 }).map((_, index) => (
                  <Skeleton key={index} className="h-16 w-full" />
                ))}
              </div>
            }
            errorFallback={
              <ErrorState
                message={
                  error instanceof Error
                    ? error.message
                    : "No se pudo cargar el inventario."
                }
                onRetry={() => void refetch()}
              />
            }
            emptyFallback={
              <EmptyState
                title="Sin productos en el inventario"
                description="Crea un nuevo producto o limpia el filtro de búsqueda."
                action={
                  <Button onClick={openCreateForm}>Nuevo producto</Button>
                }
              />
            }
          >
            <Card className="overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-line bg-surface-elevated text-xs uppercase text-content-muted">
                    <tr>
                      <th className="px-4 py-3">Producto</th>
                      <th className="px-4 py-3">Categoría</th>
                      <th className="px-4 py-3">Precio</th>
                      <th className="px-4 py-3">Stock</th>
                      <th className="px-4 py-3">Estado</th>
                      <th className="px-4 py-3 text-right">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {filteredProducts.map((product) => (
                      <tr key={product.id} className="hover:bg-surface-elevated/40">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <img
                              src={sanitizeProductImageUrl(product.thumbnail)}
                              alt={product.title}
                              className="size-10 shrink-0 rounded-control object-cover bg-surface-elevated"
                            />
                            <div className="min-w-0">
                              <p className="max-w-xs truncate font-semibold text-content">
                                {product.title}
                              </p>
                              <p className="text-xs text-content-muted">
                                {product.brand}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-content-muted">
                          {formatCategoryLabel(product.category)}
                        </td>
                        <td className="px-4 py-3 font-semibold tabular-nums text-content">
                          {formatCurrency(product.price)}
                        </td>
                        <td className="px-4 py-3 tabular-nums text-content">
                          {product.stock}
                        </td>
                        <td className="px-4 py-3">
                          <Badge tone={product.active ? "success" : "neutral"}>
                            {product.active ? "Activo" : "Inactivo"}
                          </Badge>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex justify-end gap-1.5">
                            <Button
                              size="sm"
                              variant="secondary"
                              onClick={() => openEditForm(product)}
                              aria-label={`Editar ${product.title}`}
                            >
                              <Edit3 className="size-3.5" aria-hidden="true" />
                              <span className="hidden sm:inline">Editar</span>
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => void handleToggleActive(product)}
                              aria-label={
                                product.active
                                  ? `Desactivar ${product.title}`
                                  : `Activar ${product.title}`
                              }
                            >
                              {product.active ? (
                                <EyeOff className="size-3.5" aria-hidden="true" />
                              ) : (
                                <Eye className="size-3.5" aria-hidden="true" />
                              )}
                              <span className="hidden sm:inline">
                                {product.active ? "Desactivar" : "Activar"}
                              </span>
                            </Button>
                            <Button
                              size="sm"
                              variant="danger"
                              onClick={() => setDeletingProduct(product)}
                              aria-label={`Eliminar ${product.title}`}
                            >
                              <Trash2 className="size-3.5" aria-hidden="true" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </StateBoundary>
        </section>
      ) : (
        <section aria-label="Gestión de pedidos" className="space-y-4">
          {orders.length === 0 ? (
            <EmptyState
              title="No hay pedidos registrados aún"
              description="Completa una compra simulada en el checkout para gestionar sus transiciones de estado aquí."
              action={
                <Link
                  to="/"
                  className="inline-flex min-h-11 items-center justify-center rounded-control bg-primary px-4 py-2 text-sm font-medium text-on-primary hover:bg-primary-hover"
                >
                  Ir al catálogo
                </Link>
              }
            />
          ) : (
            <div className="space-y-3">
              {orders.map((order) => {
                const nextTransitions = ALLOWED_ORDER_TRANSITIONS[order.status];
                return (
                  <Card key={order.id}>
                    <CardHeader className="flex-wrap">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-display font-bold text-content">
                            {order.id}
                          </span>
                          <Badge tone={getOrderStatusTone(order.status)}>
                            {getOrderStatusLabel(order.status)}
                          </Badge>
                        </div>
                        <p className="text-xs text-content-muted">
                          {order.shippingAddress.fullName} (
                          {order.shippingAddress.email}) ·{" "}
                          {formatDateTime(order.createdAt)}
                        </p>
                      </div>
                      <span className="text-lg font-bold tabular-nums text-content">
                        {formatCurrency(order.total)}
                      </span>
                    </CardHeader>

                    <CardBody className="flex flex-wrap items-center justify-between gap-3">
                      <p className="text-xs text-content-muted">
                        {order.items.length} línea(s) · {order.weatherDeliveryNote}
                      </p>

                      {nextTransitions.length > 0 ? (
                        <div className="flex flex-wrap gap-2">
                          {nextTransitions.map((nextStatus) => (
                            <Button
                              key={nextStatus}
                              size="sm"
                              variant={
                                nextStatus === "cancelled"
                                  ? "danger"
                                  : "secondary"
                              }
                              onClick={() =>
                                handleTransitionOrder(order.id, nextStatus)
                              }
                            >
                              Marcar como {getOrderStatusLabel(nextStatus)}
                            </Button>
                          ))}
                        </div>
                      ) : (
                        <span className="text-xs font-medium text-content-muted">
                          Estado final alcanzado
                        </span>
                      )}
                    </CardBody>
                  </Card>
                );
              })}
            </div>
          )}
        </section>
      )}

      {isFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-canvas/75 backdrop-blur-xs"
            aria-hidden="true"
            onClick={closeForm}
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby={`${baseId}-product-modal-title`}
            className="relative z-10 max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-card border border-line bg-surface p-6 text-content shadow-xl"
          >
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2
                id={`${baseId}-product-modal-title`}
                className="font-display text-xl font-bold"
              >
                {editingProduct ? "Editar producto" : "Nuevo producto"}
              </h2>
              <button
                type="button"
                onClick={closeForm}
                aria-label="Cerrar formulario de producto"
                className="inline-flex min-h-9 min-w-9 cursor-pointer items-center justify-center rounded-control text-content hover:bg-surface-elevated"
              >
                <X className="size-5" aria-hidden="true" />
              </button>
            </div>

            <form
              onSubmit={(event) => void handleSaveProduct(event)}
              noValidate
              className="space-y-4"
            >
              {formErrors.form && (
                <p
                  role="alert"
                  className="rounded-control border border-line-danger p-2.5 text-xs font-medium text-danger-content"
                >
                  {formErrors.form}
                </p>
              )}

              <Input
                id={`${baseId}-title`}
                label="Título"
                placeholder="Ej. Mochila Urbana Impermeable"
                value={formState.title}
                onChange={(event) =>
                  setFormState((prev) => ({
                    ...prev,
                    title: event.target.value,
                  }))
                }
                error={formErrors.title}
              />

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor={`${baseId}-description`}
                  className="text-sm font-medium text-content"
                >
                  Descripción
                </label>
                <textarea
                  id={`${baseId}-description`}
                  rows={3}
                  aria-invalid={formErrors.description ? true : undefined}
                  placeholder="Describe características, materiales y beneficios (mínimo 10 caracteres)."
                  value={formState.description}
                  onChange={(event) =>
                    setFormState((prev) => ({
                      ...prev,
                      description: event.target.value,
                    }))
                  }
                  className="w-full rounded-control border border-line-control bg-surface px-3.5 py-2 text-sm text-content placeholder:text-content-muted"
                />
                {formErrors.description && (
                  <p role="alert" className="text-xs font-medium text-danger-content">
                    {formErrors.description}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <Input
                  id={`${baseId}-price`}
                  type="number"
                  step="0.01"
                  label="Precio (USD)"
                  value={formState.price}
                  onChange={(event) =>
                    setFormState((prev) => ({
                      ...prev,
                      price: event.target.value,
                    }))
                  }
                  error={formErrors.price}
                />
                <Input
                  id={`${baseId}-stock`}
                  type="number"
                  step="1"
                  label="Stock"
                  value={formState.stock}
                  onChange={(event) =>
                    setFormState((prev) => ({
                      ...prev,
                      stock: event.target.value,
                    }))
                  }
                  error={formErrors.stock}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <Input
                  id={`${baseId}-category`}
                  label="Categoría"
                  placeholder="sunglasses"
                  value={formState.category}
                  onChange={(event) =>
                    setFormState((prev) => ({
                      ...prev,
                      category: event.target.value,
                    }))
                  }
                  error={formErrors.category}
                />
                <Input
                  id={`${baseId}-brand`}
                  label="Marca"
                  placeholder="NexShop"
                  value={formState.brand}
                  onChange={(event) =>
                    setFormState((prev) => ({
                      ...prev,
                      brand: event.target.value,
                    }))
                  }
                  error={formErrors.brand}
                />
              </div>

              <Input
                id={`${baseId}-thumbnail`}
                type="url"
                label="URL de imagen (https:// obligatorio)"
                placeholder="https://cdn.dummyjson.com/..."
                value={formState.thumbnail}
                onChange={(event) =>
                  setFormState((prev) => ({
                    ...prev,
                    thumbnail: event.target.value,
                  }))
                }
                error={formErrors.thumbnail}
              />

              <div className="flex justify-end gap-2 pt-2">
                <Button variant="secondary" onClick={closeForm}>
                  Cancelar
                </Button>
                <Button type="submit">
                  {editingProduct ? "Guardar cambios" : "Crear producto"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deletingProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-canvas/75 backdrop-blur-xs"
            aria-hidden="true"
            onClick={() => setDeletingProduct(null)}
          />
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby={`${baseId}-delete-title`}
            className="relative z-10 w-full max-w-md rounded-card border border-line bg-surface p-6 text-content shadow-xl"
          >
            <h2
              id={`${baseId}-delete-title`}
              className="font-display text-lg font-bold"
            >
              ¿Eliminar producto?
            </h2>
            <p className="mt-2 text-sm text-content-muted">
              Se eliminará{" "}
              <strong className="text-content">{deletingProduct.title}</strong>{" "}
              del inventario local de NexShop.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <Button
                variant="secondary"
                onClick={() => setDeletingProduct(null)}
              >
                Cancelar
              </Button>
              <Button
                variant="danger"
                onClick={() => void handleConfirmDelete()}
              >
                Confirmar eliminación
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
