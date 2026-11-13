# Podium Pros — 3D Product Configurator & Quote Prototype

Interactive 3D product configurator and custom quote request prototype for **Podium Pros** AV stage lecterns. Built with React, TypeScript, Tailwind CSS, and React Three Fiber (Three.js).

> **Note:** This is a client-side prototype intended as a starting point/reference for building the production application. All catalog data, pricing rules, and quote submissions currently live in client-side state (`src/data.ts`).

---

## Tech Stack

- **Framework:** React 19 + TypeScript + Vite 6
- **3D Rendering:** `three`, `@react-three/fiber`, `@react-three/drei`
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`)
- **Animations & Icons:** `motion` (Framer Motion), `lucide-react`

---

## Getting Started

### Prerequisites
- Node.js 20+ and npm

### Run Locally
```bash
npm install
npm run dev
```
The dev server starts at `http://localhost:3000`.

### Other Scripts
- `npm run build` — Production build to `dist/`
- `npm run preview` — Preview the production build locally
- `npm run lint` — TypeScript typecheck (`tsc --noEmit`)

No API keys or backend services are required to run the app as-is. (`.env.example` contains template variables from the starter environment that are not currently used by the frontend.)

---

## Project Structure

```text
├── index.html                  # HTML entry point
├── package.json                # Dependencies and npm scripts
├── vite.config.ts              # Vite + Tailwind configuration
└── src/
    ├── main.tsx                # React root mount
    ├── index.css               # Tailwind v4 theme tokens & print styles
    ├── App.tsx                 # Top-level view switcher (configurator <-> checkout) & quote cart state
    ├── types.ts                # Core TypeScript interfaces (Product, SelectedConfig, QuoteRequest, etc.)
    ├── data.ts                 # Hardcoded catalog (products, accessories, packaging rules, email templates)
    └── components/
        ├── ProductConfigurator.tsx  # 5-step configurator UI, pricing calculation, and 3D/photo viewer controls
        ├── Lectern3D.tsx            # Interactive Three.js / React Three Fiber 3D lectern model & logo overlay
        ├── LecternAccessories.tsx   # Procedural 3D accessory meshes (mics, shock mounts, rear door)
        └── QuoteCheckout.tsx        # Quote cart summary, client info form, and printable proposal view
```

---

## How the App Works

1. **Product Selection (`App.tsx`):**
   - Users can switch between models defined in `PRODUCTS` (`src/data.ts`) via the header dropdown.
   - `App.tsx` holds `quoteCart` and `quotesLog` in React state and switches between `ProductConfigurator` and `QuoteCheckout`.

2. **5-Step Configurator (`ProductConfigurator.tsx`):**
   - **Step 1 (Welcome / Overview):** Product highlights and specs.
   - **Step 2 (Finish):** Panel material selection (`matte-black`, `brushed-aluminum`, `frosted-acrylic`).
   - **Step 3 (Branding):** Logo application type (`none`, `dimensional`, `vinyl-acrylic`, `vinyl-magnetic`, `laser`, `vinyl-panel`, `full-panel`), custom text or uploaded image/logo, scale, and vertical position.
   - **Step 4 (Accessories):** Add-ons from `ACCESSORIES` (`src/data.ts`), including mutually exclusive rules (e.g. single vs. dual XLR shock mounts).
   - **Step 5 (Review):** Full itemized cost breakdown including unit price, accessories, quantity, and crating/packaging fee.

3. **3D & Photo Viewport (`Lectern3D.tsx` & `LecternAccessories.tsx`):**
   - Supports switching between **3D Interactive (`vector`)**, **Product Photo (`photo`)**, and **Gallery (`gallery`)** views, plus front/back/top camera presets.
   - Renders procedural 3D lectern geometry, material shaders, uploaded/text logos, and attached accessories in real time.

4. **Quote Proposal & Checkout (`QuoteCheckout.tsx`):**
   - Displays configured items, calculates crating fees using `INITIAL_ADMIN_SETTINGS.packagingRules`, and generates a printable proposal (`#printable-proposal-card` with print styles in `src/index.css`).

---

## Notes for Rebuilding in Production

If you are using this prototype as a reference to build the production version from scratch, the main areas to replace or expand are:
- **Backend & Persistence:** Replace hardcoded `src/data.ts` and local React state with a CMS/database/API for products, pricing rules, and submitted quotes.
- **Email / CRM Integration:** Wire `QuoteCheckout` form submission to a real backend endpoint or email/CRM service instead of client-only state.
- **Asset Hosting:** Product photos and logos currently reference external URLs on `podiumpros.com`; move these to your own CDN/public assets if needed.
- **3D Models (Procedural Three.js — No CAD/GLB Files):** We do not have CAD or `.glb` files for these products. The 3D models should continue to be built procedurally in React Three Fiber / Three.js (following the pattern in `src/components/Lectern3D.tsx` and `src/components/LecternAccessories.tsx`), using primitives, `RoundedBox`, custom materials, and dynamic logo/accessory placement. Note that currently `Lectern3D.tsx` renders one unified lectern geometry—additional product models in `PRODUCTS` should each map to their own procedural 3D component/geometry as the catalog expands.
