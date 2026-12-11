# EasyBuyy — React E-Commerce Storefront

A well-structured, multi-category React 19 e-commerce web application built with **Vite**, **React Router**, **Context API + `useReducer`**, **CSS Modules + Design Tokens**, and **Vitest**.

## Key Features
- **All-Inclusive 6-Department Storefront**: Phones & Tablets, Electronics, Fashion, Home & Kitchen, Health & Beauty, and Groceries (24 curated products in Nigerian Naira `₦`).
- **Home Showcase**: Editorial hero bento grid, category directory, live-ticking Flash Sales countdown with stock bars, balanced 2×4 Recommended grid, and trust strip.
- **Filterable Shop Catalog (`/shop`)**: URL-synced category, brand, price range (`₦`), rating, availability filters, removable filter chips, sorting, live instant navbar search, and pagination.
- **Product Detail Page (`/product/:slug`)**: Multi-image gallery, colour/size variant selection, quantity stepper, Buy Now fast-track, tabbed Description / Specs / Customer Reviews (with working review submission).
- **Cart & Slide-Out Drawer (`/cart`)**: Variant-aware cart lines, Save for Later (moves to Wishlist), free-delivery progress bar (₦75,000 threshold), and working promo codes (`EASY10`, `SAVE5000`, `FREESHIP`).
- **3-Step Checkout & Order History (`/checkout`, `/order-confirmation/:id`, `/orders`)**: Form validation, Nigerian states selector, Door Delivery vs Pickup Station, Card (Visa/Mastercard/Verve), Bank Transfer, and Pay on Delivery, with orders persisted in `localStorage`.
- **Wishlist, Demo Account & Light/Dark Theme**: Persistent favorites, one-click demo login (*Ada Okafor*), and theme toggle.

## Project Architecture
```text
src/
├── components/
│   ├── cart/         # Slide-out CartDrawer
│   ├── layout/       # AnnouncementBar, Navbar, Footer, FunnelHeader, StoreLayout, FunnelLayout
│   ├── product/      # Reusable ProductCard (recommended, catalog, flash modes)
│   └── ui/           # RatingStars, EmptyState, ToastContainer, ScrollToTop
├── context/          # Cart (useReducer), Wishlist, Auth/Orders, Theme, Toast, AppProviders
├── data/             # Categories, 24 Products, Promo Codes, Nigerian States
├── hooks/            # useCart, useWishlist, useAuth, useTheme, useToast, useLocalStorage, useDebounce, useCountdown, useProductFilters
├── pages/            # Home, Shop, ProductDetail, Cart, Checkout, OrderConfirmation, Orders, Wishlist, Account, NotFound
├── styles/           # tokens.css (Light & Dark CSS variables)
└── utils/            # formatters.js & pricing.js (unit tested)
```

## Scripts
```bash
npm install     # Install dependencies
npm run dev     # Start local development server
npm test        # Run Vitest unit & integration tests
npm run lint    # Run oxlint static analysis
npm run build   # Build optimized production bundle
```
