export {
  CART_STORAGE_KEY,
  useCartStore,
  type CartItem,
  type CartStoreState,
} from "./model/cartStore";
export {
  COUPONS,
  FREE_SHIPPING_THRESHOLD,
  STANDARD_SHIPPING_COST,
  calculateCartTotals,
  couponCodeSchema,
  validateCoupon,
  type CartCalculableItem,
  type CartTotals,
  type CouponCode,
  type CouponDefinition,
} from "./model/coupons";
