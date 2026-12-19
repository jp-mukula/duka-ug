# Duka UG

A simple, mobile-first online shop for the Ugandan market, built as a learning project.

- Storefront: categories, search, product pages, cart
- Checkout with pay-on-delivery (Mobile Money or cash) and order tracking
- Admin area: products with photo upload, orders with status updates
- Supabase for the database, logins and photos; falls back to sample products without it

**Start here: [docs/GUIDE.md](docs/GUIDE.md)**: the tools, how the code works, connecting Supabase, going live, payments and the mobile-app plan.

```bash
npm install
cp .env.example .env.local   # then fill in your values
npm run dev                  # http://localhost:3000
```

Stack: Next.js 16 · React 19 · TypeScript · Tailwind CSS 4 · Supabase. Hosting: Vercel.
