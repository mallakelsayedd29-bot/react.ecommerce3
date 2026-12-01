/* ---------------------------- API shapes ---------------------------- */

export interface Category {
  _id: string
  name: string
  slug?: string
  image: string
}

export interface Subcategory {
  _id: string
  name: string
  slug?: string
  category?: string
}

export interface Brand {
  _id: string
  name: string
  slug?: string
  image: string
}

export interface Product {
  _id: string
  id?: string
  title: string
  slug?: string
  description: string
  quantity: number
  sold: number
  price: number
  priceAfterDiscount?: number
  imageCover: string
  images?: string[]
  category?: Category
  subcategory?: Subcategory[]
  brand?: Brand
  ratingsAverage: number
  ratingsQuantity: number
}

export interface Pagination {
  currentPage: number
  numberOfPages: number
  limit: number
  nextPage?: number
  prevPage?: number
}

export interface ListResponse<T> {
  results?: number
  metadata?: Pagination
  data: T[]
}

export interface ItemResponse<T> {
  data: T
}

/* ------------------------------- Auth ------------------------------- */

export interface LoginBody {
  email: string
  password: string
}

export interface RegisterBody {
  name: string
  email: string
  phone: string
  password: string
  rePassword: string
}

export interface ResetPasswordBody {
  email: string
  newPassword: string
}

export interface ChangePasswordBody {
  currentPassword: string
  password: string
  rePassword: string
}

export interface UpdateProfileBody {
  name?: string
  email?: string
  phone?: string
}

export interface AuthResponse {
  message?: string
  token: string
}

export interface MessageResponse {
  message?: string
  statusMsg?: string
}

// the user info that lives inside the JWT payload
export interface JwtUser {
  id: string
  name: string
  role: string
  iat?: number
  exp?: number
}

/* ------------------------------- Cart ------------------------------- */

export interface CartItem {
  _id: string
  count: number
  price: number
  product: Product
}

export interface CartResponse {
  numOfCartItems: number
  cartId?: string
  message?: string
  data: {
    _id?: string
    products: CartItem[]
    totalCartPrice: number
  }
}

/* ----------------------------- Wishlist ----------------------------- */

export interface WishlistResponse extends MessageResponse {
  count?: number
  data: Product[]
}

/* ------------------------------ Orders ------------------------------ */

export interface ShippingAddress {
  details: string
  phone: string
  city: string
}

export interface OrderItem {
  _id: string
  count: number
  price: number
  product?: Partial<Product>
}

export interface Order {
  _id: string
  id: number | string
  createdAt: string
  paymentMethodType: string
  isPaid: boolean
  isDelivered: boolean
  cartItems: OrderItem[]
  shippingAddress?: ShippingAddress
  totalOrderPrice: number
}

export interface CheckoutBody {
  shippingAddress: ShippingAddress
}

export interface CheckoutSessionResponse {
  status?: string
  session?: { url?: string }
}

/* ---------------------------- Addresses ----------------------------- */

export interface Address extends ShippingAddress {
  _id: string
  name: string
}

export type NewAddressBody = Omit<Address, '_id'>
