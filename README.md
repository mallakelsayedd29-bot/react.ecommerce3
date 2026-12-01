# FreshCart

E-commerce front end built with **Next.js (App Router) + TypeScript**, Tailwind CSS, Context API and React Query.
API: https://ecommerce.routemisr.com/api/v1

## Run

```bash
npm install
npm run dev        # development  -> http://localhost:3000
npm run build      # production build
npm start          # run the production build
npm run typecheck  # TypeScript check
npm run lint       # ESLint
```

## Features / API endpoints used

| Area | Endpoints |
| --- | --- |
| Auth | signup, signin, forgotPasswords, verifyResetCode, resetPassword, changeMyPassword, verifyToken, updateMe |
| Products | products (pagination, search, sort, category/brand/price filters), products/:id |
| Categories | categories, categories/:id, categories/:id/subcategories |
| Brands | brands, brands/:id |
| Cart | get, add, update count, remove item, clear cart |
| Wishlist | get, add, remove |
| Orders | cash order, Stripe checkout session (online), orders/user/:id |
| Addresses | get, add, remove (used in Account and Checkout) |

## Structure

```
src/
  app/                      Next.js App Router (every folder = a route)
    layout.tsx              root layout: providers + navbar + footer
    page.tsx                /
    products/               /products and /products/[id]
    brands/  categories/    list pages and [id] details pages
    (guest)/                login, register, forgot-password  (only for logged-out users)
    (protected)/            cart, wishlist, checkout, orders, allorders, account, change-password
    not-found.tsx           404 page
  api/                      axios client (token header) and typed endpoint functions
  context/                  Auth, Cart, Wishlist state
  components/               shared UI (Navbar, ProductCard, Pagination ...)
  types/                    TypeScript types of the API data
  utils/                    helpers (formatPrice, validators ...)
```

`(guest)` and `(protected)` are route groups: they share a layout that redirects the user,
and they do not appear in the URL.
