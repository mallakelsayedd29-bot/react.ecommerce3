import axios, { type AxiosResponse } from 'axios'
import api from './client'
import type {
  Address,
  AuthResponse,
  Brand,
  CartResponse,
  Category,
  ChangePasswordBody,
  CheckoutBody,
  CheckoutSessionResponse,
  ItemResponse,
  ListResponse,
  LoginBody,
  MessageResponse,
  NewAddressBody,
  Order,
  Product,
  RegisterBody,
  ResetPasswordBody,
  Subcategory,
  UpdateProfileBody,
  WishlistResponse,
} from '@/types'

const unwrap = <T>(promise: Promise<AxiosResponse<T>>): Promise<T> => promise.then((res) => res.data)

// query string params used by the list endpoints (page, limit, sort, filters ...)
export type QueryParams = Record<string, string | number>

/* ------------------------------ Auth ------------------------------ */
export const registerUser = (body: RegisterBody) => unwrap(api.post<AuthResponse>('/auth/signup', body))
export const loginUser = (body: LoginBody) => unwrap(api.post<AuthResponse>('/auth/signin', body))
export const forgotPassword = (email: string) =>
  unwrap(api.post<MessageResponse>('/auth/forgotPasswords', { email }))
export const verifyResetCode = (resetCode: string) =>
  unwrap(api.post<MessageResponse>('/auth/verifyResetCode', { resetCode }))
export const resetPassword = (body: ResetPasswordBody) =>
  unwrap(api.put<AuthResponse>('/auth/resetPassword', body))
export const changePassword = (body: ChangePasswordBody) =>
  unwrap(api.put<AuthResponse>('/users/changeMyPassword', body))
export const verifyToken = () => unwrap(api.get<MessageResponse>('/auth/verifyToken'))
export const updateMe = (body: UpdateProfileBody) => unwrap(api.put<MessageResponse>('/users/updateMe/', body))

/* ---------------------------- Products ---------------------------- */
export const getProducts = (params?: QueryParams) =>
  unwrap(api.get<ListResponse<Product>>('/products', { params }))
export const getProduct = (id: string) => unwrap(api.get<ItemResponse<Product>>(`/products/${id}`))

/* --------------------- Categories & Subcategories ------------------ */
export const getCategories = (params?: QueryParams) =>
  unwrap(api.get<ListResponse<Category>>('/categories', { params }))
export const getCategory = (id: string) => unwrap(api.get<ItemResponse<Category>>(`/categories/${id}`))
export const getSubcategoriesOfCategory = (id: string) =>
  unwrap(api.get<ListResponse<Subcategory>>(`/categories/${id}/subcategories`))
export const getSubcategories = () => unwrap(api.get<ListResponse<Subcategory>>('/subcategories'))

/* ------------------------------ Brands ----------------------------- */
export const getBrands = (params?: QueryParams) => unwrap(api.get<ListResponse<Brand>>('/brands', { params }))
export const getBrand = (id: string) => unwrap(api.get<ItemResponse<Brand>>(`/brands/${id}`))

/* ------------------------------- Cart ------------------------------ */
// a user without a cart gets a 404 from the API, we treat it as an empty cart
export const getCart = (): Promise<CartResponse> =>
  unwrap(api.get<CartResponse>('/cart')).catch((error: unknown) => {
    if (axios.isAxiosError(error) && error.response?.status === 404) {
      const emptyCart: CartResponse = { numOfCartItems: 0, data: { products: [], totalCartPrice: 0 } }
      return emptyCart
    }
    throw error
  })
export const addToCart = (productId: string) => unwrap(api.post<CartResponse>('/cart', { productId }))
export const updateCartItem = ({ productId, count }: { productId: string; count: number }) =>
  unwrap(api.put<CartResponse>(`/cart/${productId}`, { count }))
export const removeCartItem = (productId: string) => unwrap(api.delete<CartResponse>(`/cart/${productId}`))
export const clearCart = () => unwrap(api.delete<MessageResponse>('/cart'))

/* ----------------------------- Wishlist ---------------------------- */
export const getWishlist = () => unwrap(api.get<WishlistResponse>('/wishlist'))
export const addToWishlist = (productId: string) => unwrap(api.post<WishlistResponse>('/wishlist', { productId }))
export const removeFromWishlist = (productId: string) =>
  unwrap(api.delete<WishlistResponse>(`/wishlist/${productId}`))

/* ------------------------------ Orders ----------------------------- */
export const createCashOrder = (cartId: string, body: CheckoutBody) =>
  unwrap(api.post<MessageResponse>(`/orders/${cartId}`, body))
export const createCheckoutSession = (cartId: string, returnUrl: string, body: CheckoutBody) =>
  unwrap(api.post<CheckoutSessionResponse>(`/orders/checkout-session/${cartId}`, body, { params: { url: returnUrl } }))
export const getUserOrders = (userId: string) =>
  unwrap(api.get<Order[] | ListResponse<Order>>(`/orders/user/${userId}`))

/* ----------------------------- Addresses --------------------------- */
export const getAddresses = () => unwrap(api.get<ListResponse<Address>>('/addresses'))
export const addAddress = (body: NewAddressBody) => unwrap(api.post<MessageResponse>('/addresses', body))
export const removeAddress = (id: string) => unwrap(api.delete<MessageResponse>(`/addresses/${id}`))
