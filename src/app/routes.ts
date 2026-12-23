import { type RouteConfig, index, route } from "@react-router/dev/routes";

const page = (name: string) => `../features/${name}.tsx`;

export default [
  index(page("auth/login-page")),
  route("forgot-password", page("auth/forgot-password-page")),
  route("session", "routes/session.ts"),
  route("api/*", "routes/api.ts"),

  route("dashboard", page("layout/dashboard-layout"), [
    index(page("overview/overview-page")),

    route("users", page("users/users-page")),
    route("users/:userId", page("users/user-layout"), [
      index(page("users/user-profile")),
      route("orders", page("users/user-orders")),
      route("cart", page("users/user-cart")),
      route("reviews", page("users/user-reviews")),
      route("wishlist", page("users/user-wishlist")),
      route("addresses", page("users/user-addresses")),
    ]),

    route("products", page("products/products-page")),
    route("products/new", page("products/add-products-page")),
    route("products/:productId", page("products/product-page")),

    // Categories, subcategories and brands share their pages.
    route("categories", page("catalog/catalog-page"), { id: "categories" }),
    route("categories/:itemId", page("catalog/catalog-item-page"), { id: "category" }),
    route("subcategories", page("catalog/catalog-page"), { id: "subcategories" }),
    route("subcategories/:itemId", page("catalog/catalog-item-page"), { id: "subcategory" }),
    route("brands", page("catalog/catalog-page"), { id: "brands" }),
    route("brands/:itemId", page("catalog/catalog-item-page"), { id: "brand" }),

    route("coupons", page("coupons/coupons-page")),
    route("coupons/:couponId", page("coupons/coupon-page")),

    route("orders", page("orders/orders-page")),
    route("orders/:orderId", page("orders/order-page")),

    route("reviews", page("reviews/reviews-page")),
    route("reviews/:reviewId", page("reviews/review-page")),

    route("account", page("account/account-layout"), [
      index(page("account/account-profile")),
      route("addresses", page("account/account-addresses")),
      route("wishlist", page("account/account-wishlist")),
      route("cart", page("account/account-cart")),
    ]),
  ]),
] satisfies RouteConfig;
