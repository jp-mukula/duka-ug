# Duka UG: a beginner's guide to building and launching an online shop in Uganda

This guide comes with the code in this folder. Read it next to the code: every idea here points to a real file.

---

## 1. The plan: 5 milestones

We build in small steps. After each one you review it, play with it, and ask questions before we move on.

| Milestone | What you get | Cost |
|---|---|---|
| **(a) Storefront** ✅ | Home page, categories, search, product pages, cart, checkout that sends the order to WhatsApp | Free |
| **(b) Database + admin** ✅ *code done, connect your Supabase (section 5)* | Products stored online (Supabase); an admin page where the shop owner adds products and photos without touching code | Free |
| **(c) Orders** ✅ *saved orders, tracking page, admin order list (pay on delivery)* · **(c2) Online MoMo**: next | Orders saved in the database, order-status page, SMS/WhatsApp alerts; online MTN MoMo / Airtel Money through a payment company | Free to build; the payment company takes a small % per sale |
| **(d) Go live** ✅ *site ready; follow section 7 to publish* | Code on GitHub, website live on the internet with a free address, then optionally your own domain | Free (domain is optional and paid) |
| **(e) Mobile app** | Installable app (PWA), then a real Android app for the Google Play Store | Free; Play Store costs a one-time US$25 |

---

## 2. The tools, and why we picked them

Think of building a shop like building a house: you need tools, materials and land.

### Tools on your computer (all free)
| Tool | What it is | Why |
|---|---|---|
| **VS Code** | The code editor | Free, the most popular editor, lots of help online |
| **Node.js** | Runs JavaScript on your computer | Needed to run and build the site. You have v22 |
| **Git** | Saves every version of your code | You can undo mistakes, and it is how code reaches the hosting company |
| **GitHub** (website) | Stores your Git code online | Free. Also your **portfolio**: clients look at it |

### Materials: the code itself
| Technology | What it does | Why it's a good choice for a side hustle |
|---|---|---|
| **HTML / CSS / JavaScript** | The 3 languages every website is made of | Unavoidable. Learn the basics first (see section 8) |
| **React** | Builds pages from reusable pieces called *components* (`ProductCard`, `Header`…) | The most requested front-end skill in job adverts |
| **Next.js** (version 16) | A framework on top of React: pages, links, speed, SEO | One project gives you a website, the server code and fast pages. Hosts free on Vercel |
| **TypeScript** | JavaScript with *types* (it checks that a price is a number, for example) | Catches mistakes before customers see them |
| **Tailwind CSS** | Styling with short class names, like `bg-emerald-700 p-4` | Fast to write, no separate CSS files to manage |

### Land: where the site lives (hosting)
| Service | Used for | Free plan |
|---|---|---|
| **Vercel** | Hosting the website | Free "Hobby" plan. ⚠️ Vercel's terms say Hobby is for **personal, non-commercial** use. Fine for learning and your demo. For a paying client's live shop, use their Pro plan, or Netlify / Cloudflare (both have free plans that allow commercial use) |
| **Supabase** (milestone b) | Database, logins, photo storage | Free plan. Free projects **pause after about a week with no visitors**; one click wakes them up |

> **Check prices yourself.** Free plans change. Before you promise a client "free hosting", read the provider's current pricing page.

---

## 3. A tour of the code

```
duka-ug/
├── src/
│   ├── app/                    ← every folder here is a web address (URL)
│   │   ├── layout.tsx          ← the frame around every page (header + footer)
│   │   ├── page.tsx            ← the home page  →  /
│   │   ├── product/[slug]/     ← one file for ALL products  →  /product/kitenge-dress
│   │   ├── category/[slug]/    ← one file for ALL categories →  /category/phones
│   │   ├── search/             ← /search?q=rice
│   │   ├── cart/               ← /cart
│   │   ├── checkout/           ← /checkout  (actions.ts saves the order)
│   │   ├── order/[code]/       ← the customer's order-tracking page
│   │   └── not-found.tsx       ← shown for a wrong address
│   │   └── admin/              ← 🔒 the shop owner's area  →  /admin
│   │       ├── login/          ← log-in page
│   │       ├── products/new/   ← add a product
│   │       ├── products/[id]/  ← edit a product
│   │       ├── orders/         ← list of orders, with status filters
│   │       ├── orders/[id]/    ← one order: call / WhatsApp the customer, change status
│   │       └── actions.ts      ← Server Actions: save / delete (they check you're an admin)
│   ├── components/             ← reusable pieces: Header, ProductCard, CartView…
│   │   └── admin/              ← ProductForm, ImageUpload (shrinks photos), LoginForm
│   ├── lib/
│   │   ├── data.ts             ← ⭐ every page reads products through here (cached)
│   │   ├── supabase/           ← the connection to Supabase (public, server, browser)
│   │   ├── sample-data.ts      ← demo products, used until Supabase is connected
│   │   ├── types.ts            ← what a Product and a Category look like
│   │   ├── config.ts           ← ✏️ shop name, WhatsApp number, delivery fees
│   │   └── cart.ts             ← how the cart is saved in the browser
│   └── proxy.ts                ← keeps the admin logged in (renews the login)
├── supabase/
│   ├── schema.sql              ← ⭐ database tables + SECURITY RULES (run once in Supabase)
│   ├── seed.sql                ← the 14 demo products (optional)
│   └── 002_orders.sql          ← ⭐ milestone (c): orders, delivery fees, place_order()
├── .env.example                ← copy to .env.local for your secret/personal settings
├── package.json                ← list of libraries and the commands (dev, build)
└── docs/GUIDE.md               ← this file
```

### Three ideas to understand
1. **Folders = pages.** `src/app/cart/page.tsx` becomes `yoursite.com/cart`. A folder in `[square brackets]` is a placeholder: `product/[slug]` serves every product.
2. **Server vs. client components.** Most files run on the server and send plain HTML: fast, even on 3G. Files that start with `"use client"` run in the phone's browser, because they need clicks or memory, for example the cart and the Add-to-cart button. Keep client code small.
3. **Static pages.** When you run `npm run build`, Next.js makes every product page in advance (29 pages right now). Static pages are fast and cost almost nothing to host.

### Choices made for Uganda
- **Mobile first.** Most customers shop on an Android phone. Design for a small screen first, then make it look good on a laptop.
- **Light on data.** No downloaded fonts, emoji instead of photos for now, and static pages. Mobile data is expensive.
- **Pay on delivery.** Many buyers don't trust paying online before they see the goods, so cash or MoMo on delivery comes first.
- **WhatsApp orders.** Every shop owner already uses WhatsApp. It's free and needs no database.
- **UGX with no decimals.** `formatUGX()` in `lib/config.ts` shows `UGX 45,000`.
- **Ugandan phone check.** The checkout only accepts numbers like `0772123456` or `256772123456`.
- **Delivery zones.** Kampala/Wakiso/Entebbe (boda boda, same day) vs. upcountry (bus courier).

---

## 4. Running it on your computer

Open a terminal in the `duka-ug` folder:

```bash
npm install          # once: downloads the libraries listed in package.json
npm run dev          # starts the site at http://localhost:3000 and reloads when you save
npm run build        # checks for errors and builds the fast production version
```

Open http://localhost:3000. To see it on your phone, connect the phone to the same Wi-Fi and open `http://<your-computer's-IP>:3000`. Find the IP with `hostname -I`.

### Your first changes (try these!)
1. **Set your WhatsApp number:** copy `.env.example` to `.env.local` and put in your number (`256` + the number without the first `0`). Restart `npm run dev`.
2. **Add a product:** connect Supabase (section 5), then use **/admin → + Add product**. Before Supabase is connected, the shop shows the demo products from `src/lib/sample-data.ts`.
3. **Change the colours:** search for `emerald` (green) and `amber` (yellow) and try `blue`, `rose` or `orange`.

---

## 5. Connecting the database (milestone b): do this once, about 10 minutes

### What changed in milestone (b)
- Products now live in a **Supabase** database instead of a code file.
- **/admin**: log in, then add, edit or delete products and upload photos. No code needed.
- **Photos are shrunk in the browser** to about 50–120 KB before uploading. A 5 MB phone photo would cost customers data and load slowly on 3G.
- **Caching:** the shop asks the database once and reuses the answer (`'use cache'` in `lib/data.ts`). When you save in the admin, `updateTag("catalogue")` refreshes it straight away. This keeps the site fast and well inside Supabase's free limits.
- **Security in three layers:** (1) admin pages send visitors to the login page; (2) every Server Action checks you're an admin; (3) the database's own rules (**Row Level Security** in `supabase/schema.sql`) refuse changes from anyone who isn't on the `admins` list, even if someone gets around the first two layers.

### Step by step
1. Go to **supabase.com** → *Start your project* → sign up (GitHub sign-in is easiest).
2. **New project**: name it `duka-ug`, create a strong database password and save it in a password manager. For **Region**, pick the one closest to Uganda that's offered (e.g. Europe or South Africa if listed). Choose the **Free** plan.
3. When it's ready, open **SQL Editor → New query**. Open `supabase/schema.sql` from this project, **change `you@example.com` at the bottom to your own email**, paste the whole file, and click **Run**. You should see "Success".
4. (Optional) New query → paste `supabase/seed.sql` → **Run**. This adds the 14 demo products.
5. New query → paste `supabase/002_orders.sql` → **Run**. This adds orders and delivery fees (milestone c).
6. **Authentication → Users → Add user → Create new user**: type the same email as in step 3 and a password, and tick *Auto Confirm User*. This is your admin login.
7. **Authentication → Sign In / Providers**: turn **off** "Allow new users to sign up". Only you need an account, so strangers can't create one.
8. **Project Settings → API** (or **API Keys**): copy the **Project URL** and the **publishable** key (on older projects it's called the **anon public** key).
9. In the `duka-ug` folder, copy `.env.example` to `.env.local` and fill in:
   ```
   NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxx.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
   ```
10. Stop `npm run dev` (Ctrl+C) and start it again. Open **http://localhost:3000/admin**, log in, and add a product with a photo from your phone.

> **Which keys are secret?** The *publishable/anon* key is designed to be public: it goes to every visitor's browser, and the security rules protect the data. The **secret / service_role** key and your **database password** must NEVER go in this project, in GitHub or in a chat. We don't use them at all.

> **Free plan limits:** check supabase.com/pricing for the current numbers. Remember: a free project **pauses after about a week with no activity**. If the shop suddenly shows an error, open the Supabase dashboard and click *Restore*. Once the shop is live with real visitors this rarely happens.

### If something goes wrong
| You see | Fix |
|---|---|
| "Connect Supabase first" on /admin | `.env.local` is missing or misspelt; restart `npm run dev` |
| "Wrong email or password" | The user from step 6 doesn't exist, or the password is wrong |
| "This account is not a shop admin" | The email in the `admins` table (step 3) doesn't match. Fix it in **Table Editor → admins** |
| Error page on the shop | Project paused, or schema.sql wasn't run. Check the dashboard |
| Photo upload fails | schema.sql creates the `product-images` bucket; check **Storage** shows it |

---

## 6. How orders work (milestone c)

1. The customer checks out. The browser sends **only the product slugs, quantities and delivery details** to the Server Action in `src/app/checkout/actions.ts`.
2. That calls the database function **`place_order()`** (in `002_orders.sql`), which:
   - looks up the **real price** of every product (someone who edits their cart to make the price UGX 1 still pays the real price; we tested this),
   - refuses out-of-stock or deleted products, bad phone numbers and silly quantities,
   - adds the delivery fee from the `delivery_zones` table,
   - blocks spam: at most 5 orders per phone number per hour,
   - saves the order and returns a short **order code** (like `DK-7F3K9Q`) plus a **secret token**.
3. The customer lands on **`/order/DK-7F3K9Q?t=<secret>`**: their order-tracking page. Without the secret, nobody can open it, even if they guess the code. It doesn't show the phone number or address, in case the link gets shared.
4. You open **/admin → Orders**: the "To do" tab shows everything not delivered yet. Open an order to **Call** or **WhatsApp** the customer, then change the status (*Received → Confirmed → Out for delivery → Delivered*) and tick *Payment received*. The customer's tracking page updates at once.

**Changing delivery fees or areas:** Supabase → Table Editor → `delivery_zones`. Add a row (for example `entebbe`, "Entebbe", 7000) and it appears at checkout within the hour, or straight away after you save any product.

**Why not SMS alerts?** Sending SMS costs money per message (e.g. Africa's Talking). For now the customer can tap "Message the shop on WhatsApp" on their order page, and you check **Orders** in the admin. We can add paid SMS later.

---

## 7. Going live (milestone d)

How the pieces fit:

```
your computer ──git push──▶ GitHub (stores the code) ──automatic──▶ Vercel (builds & hosts the site)
                                                                        │
                                       customers' phones ◀── https://duka-ug.vercel.app
                                                                        │
                                                         Supabase (database, logins, photos)
```

Once it's set up, **every `git push` updates the live site within a minute or two.**

### Step 1: Tell git who you are (once per computer)
Every commit is signed with a name and email, and on GitHub **they are public**. Use GitHub's private "noreply" address so your real email stays hidden:
1. Create your free account at **github.com** (pick a professional username: clients will see it).
2. GitHub → **Settings → Emails** → tick **"Keep my email addresses private"**. Copy the address shown, which looks like `12345678+yourname@users.noreply.github.com`.
3. In a terminal:
   ```bash
   git config --global user.name "Your Name"
   git config --global user.email "12345678+yourname@users.noreply.github.com"
   ```

### Step 2: Put the code on GitHub
1. GitHub → **+ → New repository** → name `duka-ug`. **Public** turns it into a portfolio piece; **Private** if you prefer. Don't tick "Add a README" (we already have one). Click **Create repository**.
2. Install GitHub's helper and log in. It opens your browser, so you never type a password in the terminal:
   ```bash
   sudo dnf install gh        # Fedora. On Ubuntu: sudo apt install gh
   gh auth login              # choose GitHub.com → HTTPS → "Login with a web browser"
   ```
3. Connect this folder to the new repository and upload:
   ```bash
   cd ~/Desktop/duka-ug
   git remote add origin https://github.com/YOUR-USERNAME/duka-ug.git
   git push -u origin main
   ```
   Refresh the GitHub page and your code is there. **`.env.local` is not uploaded**: `.gitignore` keeps it private.

### Step 3: Host it on Vercel
1. Go to **vercel.com → Sign Up → Continue with GitHub**, and choose the **Hobby** (free) plan.
2. **Add New… → Project** → find `duka-ug` → **Import**.
3. Open **Environment Variables** and add the same values as your `.env.local`:
   | Name | Value |
   |---|---|
   | `NEXT_PUBLIC_SUPABASE_URL` | your Supabase Project URL |
   | `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | your publishable (anon) key |
   | `NEXT_PUBLIC_WHATSAPP_NUMBER` | e.g. `256772123456` |
4. Click **Deploy**. After about a minute you get a link like **`https://duka-ug.vercel.app`**. 🎉
5. In **Supabase → Authentication → URL Configuration**, set **Site URL** to that link.

### Step 4: Test it like a customer
On your phone (on mobile data, not Wi-Fi): open the link, add something to the cart, check out, and open the tracking page. Then go to `/admin` on your laptop, find the order and mark it *Confirmed*. Refresh the phone and the status changes.

### Making changes after you're live
```bash
git add -A
git commit -m "Add Entebbe delivery zone"
git push
```
Vercel rebuilds and the live site updates. If a build fails, the **old version stays online**, so customers never see a broken site. Vercel → Deployments shows the error.

> **Tip: test changes before they go live.** Create a branch (`git switch -c new-banner`), push it, and Vercel gives that branch its own **preview link**. When you're happy, merge it into `main`.

### Your own domain (optional, paid)
Buy one (section 2 has prices), then Vercel → your project → **Settings → Domains → Add**. Vercel shows 1–2 DNS records to copy into your registrar's DNS page. Within a few hours `https://www.yourshop.com` works, with a free padlock (SSL). Then set `NEXT_PUBLIC_SITE_URL=https://www.yourshop.com` in Vercel's environment variables, update Supabase's Site URL, and redeploy.

### Sharing your shop
- Post the link on your WhatsApp status. Link previews use the shop name and description from `layout.tsx`.
- **Google Search Console** (free): add your site, then submit `https://your-link/sitemap.xml` so Google finds every product.

### If the deploy fails
| Vercel says | Fix |
|---|---|
| `Could not load products` | Supabase project is paused (restore it in the dashboard) or env variables are missing/misspelt |
| Type error / lint error | Run `npm run build` on your computer first: it shows the same error, with the file and line |
| Site works but /admin says "Connect Supabase first" | Env variables were added *after* the deploy: Deployments → ⋯ → **Redeploy** |

> **Free-plan reminder:** Vercel's Hobby plan is for personal, **non-commercial** use. It's perfect for this learning shop and your portfolio. When a client pays you for a live shop, put it on Vercel Pro, or on Netlify or Cloudflare Pages (free plans that allow commercial use). Check their current terms first.

---

## 8. Payments in Uganda (milestone c2: next)

| Option | How it works | Needs |
|---|---|---|
| Cash / MoMo on delivery ✅ | The rider collects payment; you tick *Payment received* in the admin | Nothing. This works now |
| Customer sends MoMo to your merchant code | They pay, then send the transaction ID | An MTN MoMoPay / Airtel merchant code |
| **Payment company** (Flutterwave, Pesapal, DPO and others) | A "Pay with Mobile Money" button that pushes a PIN prompt to the customer's phone | Usually a **registered business** (URSB) plus KYC documents. A fee of a few % per sale; check each provider's current rates |
| MTN MoMo API directly | Same, without a middleman | More paperwork and approval from MTN. Better left for later |

---

## 9. Turning it into a mobile app (milestone e, preview)

1. **PWA (Progressive Web App): free.** We add a "manifest" and icon, and Android shows "Add to Home screen". It opens like an app, with no app store. This step gives the most value for the least work.
2. **Android app on Google Play.** We wrap the site with **Capacitor** (or a TWA, "Trusted Web Activity") to produce an `.aab` file and upload it. A Google Play developer account costs a **one-time US$25**.
3. **iPhone app.** Apple charges US$99 a year and needs a Mac. Skip it at first: most of the Ugandan market uses Android, and the PWA works on iPhone too.

---

## 10. Making this a side hustle

**Learn in this order (all free):** HTML & CSS (freeCodeCamp, MDN) → JavaScript basics → React (react.dev "Learn") → Next.js (nextjs.org/learn) → Git & GitHub. Work on this project while you learn: change something every day.

**Your first clients** are small businesses that already sell on WhatsApp, Instagram or TikTok: boutiques, electronics shops, salons, hardware stores, restaurants. They don't need Jumia; they need *their own* shop with WhatsApp ordering, which is exactly what you have now.

**What to charge:** set a one-time build fee plus a **monthly maintenance fee** (hosting, updates, adding products). The monthly fee is what turns this into steady income.

**Stay legal:** Uganda's **Data Protection and Privacy Act (2019)** covers collecting customer names and phone numbers. Add a short privacy page, collect only what you need, and look up registration with the Personal Data Protection Office (PDPO) once you handle real customer data.

**Portfolio:** put this shop live (section 7), link it on your WhatsApp status and LinkedIn, and keep the code on GitHub.

---

## Glossary
- **Framework**: ready-made structure so you don't build everything from zero (Next.js).
- **Component**: a reusable piece of a page (`ProductCard`).
- **Deploy**: put your site on the internet.
- **Domain**: your website's name (`dukaug.com`).
- **Hosting**: the computer that serves your site to visitors.
- **Database**: organised online storage for products and orders.
- **localStorage**: small storage in the browser; the cart lives there.
- **Row Level Security (RLS)**: database rules that decide, row by row, who may read or change data.
- **Server Action**: a function that runs on the server when a form is submitted.
- **Database function (RPC)**: code that runs inside the database, like `place_order()`. It's trusted because customers can't change it.
- **Migration**: a numbered SQL file that updates an existing database (`002_orders.sql`).
- **Cache**: a saved copy of an answer, so the database isn't asked again every time.
- **Environment variable**: a setting kept outside the code (`.env.local`), e.g. a phone number or secret key.
- **API**: a way for two programs to talk, e.g. your site asking a payment company to charge MoMo.
