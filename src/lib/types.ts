/** Some endpoints return a URL, others the stored Cloudinary object. */
export type Image = string | { secure_url?: string } | null | undefined;

export type Ref = { _id: string; name: string };

export type Address = { _id: string; city?: string; street?: string; phone?: string };

export type Role = "user" | "seller" | "admin";

export type User = {
  _id: string;
  name: string;
  email: string;
  age: number;
  phone?: number;
  role: Role;
  active: boolean;
  blocked: boolean;
  confirmEmail: boolean;
  image?: Image;
  address?: Address[];
  wishList?: string[];
  createdAt: string;
};

export type Review = {
  _id: string;
  comment: string;
  rating: number;
  user?: { _id: string; name: string; image?: Image } | null;
  product: string;
  createdAt: string;
};

export type Product = {
  _id: string;
  title: string;
  description: string;
  quantity: number;
  price: number;
  discount: number;
  paymentPrice: number;
  colors?: string[];
  size?: string;
  imageCover?: Image;
  images?: Image[];
  category?: Ref | null;
  subCategory?: Ref | null;
  brand?: Ref | null;
  ratingsAverage: number;
  sold: number;
  reviews?: Review[];
  createdAt: string;
};

/** Category, subcategory or brand. */
export type CatalogItem = {
  _id: string;
  name: string;
  slug?: string;
  image?: Image;
  logo?: Image;
  category?: Ref | null;
  createdAt: string;
};

export type Coupon = {
  _id: string;
  coupon: string;
  discount: number;
  expiries: string;
  createdBy: string;
  usedBy: string[];
  qrCode?: string;
  createdAt: string;
};

export type Order = {
  _id: string;
  orderId?: number;
  user: string;
  cartItems: { _id: string; product: Product | null; price: number; quantity: number }[];
  paymentMethod: "cash" | "card";
  isPaid: boolean;
  isDelivered: boolean;
  shippingAddress?: { city?: string; street?: string; phone?: string };
  totalPrice: number;
  createdAt: string;
};

export type Cart = {
  _id: string;
  cartItems: { _id: string; product: string; price: number; quantity: number }[];
  totalPrice: number;
  discount?: number;
  tPAD: number;
};
