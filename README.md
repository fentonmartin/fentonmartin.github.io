<div align="center">

<img src="public/fen-logo-dark.jpeg" alt="Fenton Martin" width="112" height="112" style="border-radius: 50%;" />

# Fenton Martin

**A digital business card you can flip, scan and save.**

[![Website](https://img.shields.io/badge/live-fen.my.id-0b0d10?style=flat-square&logo=googlechrome&logoColor=white)](https://fen.my.id)
[![Deploy](https://img.shields.io/github/actions/workflow/status/fentonmartin/fentonmartin.github.io/pages.yml?branch=master&label=deploy&style=flat-square&logo=githubactions&logoColor=white)](https://github.com/fentonmartin/fentonmartin.github.io/actions/workflows/pages.yml)
[![Astro](https://img.shields.io/badge/Astro-7-BC52EE?style=flat-square&logo=astro&logoColor=white)](https://astro.build)
[![Cloudflare Workers](https://img.shields.io/badge/Cloudflare-Workers-F38020?style=flat-square&logo=cloudflareworkers&logoColor=white)](https://workers.cloudflare.com)
[![Turnstile](https://img.shields.io/badge/protected%20by-Turnstile-F38020?style=flat-square&logo=cloudflare&logoColor=white)](https://www.cloudflare.com/products/turnstile/)

[**Open the card →**](https://fen.my.id)

</div>

---

## ✨ Features

- 🪪 **Flip card.** Profile and contact links on the front, a QR code on the back.
- 📱 **Full-screen QR.** Tap the code to show it full screen. The screen stays awake so someone can scan it.
- 🌗 **Light and dark mode.** Follows your system by default and remembers your choice, with no flash on load.
- 💾 **Save contact.** Download a vCard and add it to your phone in one tap.
- 🔒 **Bot-protected WhatsApp.** The number is never in the page source. It's revealed only after an invisible [Cloudflare Turnstile](https://www.cloudflare.com/products/turnstile/) check passes.
- 🕶️ **Private by design.** `noindex` everywhere, and AI crawlers are blocked in `robots.txt`.
- 🛡️ **Locked down.** A strict Content-Security-Policy only allows the site's own code, Turnstile and the reveal Worker.
- ♿ **Accessible.** Keyboard and screen-reader friendly, and respects reduced-motion settings.
- ⚡ **Tiny and fast.** One static page with inlined CSS, self-hosted fonts and no framework JavaScript.

## 🧭 How it works

```mermaid
sequenceDiagram
    autonumber
    participant V as Visitor
    participant P as fen.my.id (GitHub Pages)
    participant T as Cloudflare Turnstile
    participant W as reveal.fen.my.id (Worker)

    V->>P: Open the card
    P-->>V: Static page (no phone number)
    V->>T: Invisible challenge
    T-->>V: Token
    V->>W: POST { token }
    W->>T: Verify token (secret key)
    T-->>W: success
    W-->>V: WhatsApp number + full vCard
    Note over V: Cached on the device for 14 days
```

If the check fails, or the Worker isn't configured, the card still works. It just hides the WhatsApp button and offers the basic vCard without a phone number.

## 🧱 Tech stack

| Layer | Tool |
| --- | --- |
| Site | [Astro](https://astro.build) (static output) |
| Fonts | [Inter](https://fontsource.org/fonts/inter) and [Plus Jakarta Sans](https://fontsource.org/fonts/plus-jakarta-sans) via Fontsource |
| Hosting | GitHub Pages with the custom domain `fen.my.id` |
| CI/CD | GitHub Actions |
| Reveal API | Cloudflare Workers at `reveal.fen.my.id` |
| Bot check | Cloudflare Turnstile (invisible) |

## 📁 Project structure

```text
.
├── .github/
│   ├── dependabot.yml            # Weekly npm and monthly Actions updates
│   └── workflows/
│       ├── ci.yml                # Build site + test Worker on pull requests
│       ├── pages.yml             # Build and deploy the site to GitHub Pages
│       └── worker.yml            # Test and deploy the Worker to Cloudflare
├── shared/
│   ├── card.js                   # Contact details + vCard builder (used by site and Worker)
│   └── links.js                  # Categories and links on the second screen (sorted A-Z)
├── public/
│   ├── fen-logo-dark.jpeg        # Logo, black background (favicon source, shown in light mode)
│   ├── fen-logo-light.jpeg       # Logo, white background (shown in dark mode)
│   ├── favicon.ico / .png        # Browser icons
│   ├── apple-touch-icon.png      # iOS home-screen icon
│   ├── manifest.webmanifest      # PWA manifest (app name: fen.my.id)
│   ├── sw.js                     # Service worker (network first, offline fallback)
│   ├── icon-192.png / icon-512.png  # PWA icons (dark logo)
│   ├── og.png                    # Link-preview image (1200×630)
│   ├── fen-my-id.jpeg            # QR code for fen.my.id
│   ├── qris-permata.png / qris-ovo.png  # QRIS codes on the third screen (palette PNG, ~30 KB each)
│   ├── robots.txt                # Crawler rules
│   └── CNAME                     # Custom domain
├── src/
│   ├── pages/
│   │   ├── index.astro           # The card
│   │   ├── 404.astro             # Not-found page
│   │   └── fenton-martin.vcf.js  # Basic vCard (no phone), generated at build
│   ├── scripts/
│   │   ├── theme.js              # Pre-paint theme script (hashed for the CSP)
│   │   ├── card.js               # Flip, theme toggle, full-screen QR
│   │   └── reveal.js             # Turnstile + WhatsApp reveal
│   └── styles/card.css           # All styles
├── worker/
│   ├── src/index.js              # Turnstile check + WhatsApp reveal API
│   ├── test/index.test.js        # Worker tests (node:test)
│   ├── package.json              # Wrangler scripts
│   └── wrangler.toml             # Worker config, route and logs
└── .nvmrc                        # Node version for local and CI
```

## 🚀 Getting started

**Requirements:** Node.js 22.23.4+ (see `.nvmrc`) and npm.

```bash
git clone https://github.com/fentonmartin/fentonmartin.github.io.git
cd fentonmartin.github.io
nvm use            # optional, picks the Node version from .nvmrc
npm install
npm install --prefix worker
npm run dev        # http://localhost:4321
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the local dev server |
| `npm run build` | Build the site into `dist/` |
| `npm run preview` | Preview the production build |
| `npm test` | Run the Worker tests |

> [!NOTE]
> The WhatsApp reveal stays off unless both environment variables below are set. The Worker also only accepts requests from `https://fen.my.id`, so the reveal won't work on `localhost`. Everything else will.
>
> The Content-Security-Policy is only added in `npm run build` output, not in `npm run dev`. Use `npm run build && npm run preview` to test it.

## ⚙️ Configuration

### Site (build time)

Add these to a local `.env` file, or as **repository variables** under *Settings → Secrets and variables → Actions → Variables*:

| Variable | Description |
| --- | --- |
| `PUBLIC_TURNSTILE_SITE_KEY` | Turnstile site key (public) |
| `PUBLIC_REVEAL_ENDPOINT` | Worker URL, e.g. `https://reveal.fen.my.id` |

### Worker (runtime secrets)

Set these once with Wrangler. They live in Cloudflare, never in the repo.

| Secret | Description |
| --- | --- |
| `TURNSTILE_SECRET` | Turnstile secret key |
| `WA_NUMBER` | WhatsApp number, digits only, with country code (e.g. `628…`) |

### Worker deploy (GitHub secrets)

Add these under *Settings → Secrets and variables → Actions → Secrets* so CI can deploy the Worker:

| Secret | Description |
| --- | --- |
| `CLOUDFLARE_API_TOKEN` | API token with the *Edit Cloudflare Workers* template |
| `CLOUDFLARE_ACCOUNT_ID` | Your Cloudflare account ID |

If they're missing, the Worker workflow skips the deploy with a warning instead of failing.

## 📦 Deployment

### Site

Every push to `master` builds the site and deploys it to GitHub Pages. It also rebuilds every 1 January so the © year stays current. You can start it by hand from the **Actions** tab too.

### Worker

Every push to `master` that touches `worker/` or `shared/` runs the tests and then deploys the Worker. Pull requests are checked by the **CI** workflow (site build, Worker tests and a dry-run deploy) before merging. To set the runtime secrets or deploy by hand:

```bash
cd worker
npm install
npx wrangler login
npx wrangler secret put TURNSTILE_SECRET
npx wrangler secret put WA_NUMBER
npm run deploy
```

The custom domain `reveal.fen.my.id` is set in `wrangler.toml`, and Cloudflare creates its DNS record automatically. Logs are visible in the Cloudflare dashboard under *Workers → fentonmartin-wa-reveal → Observability*, or live with `npm run tail` inside `worker/`.

> [!TIP]
> Turnstile's invisible mode is chosen on the widget in the Cloudflare dashboard (*Widget mode: Invisible*), not in the code.

## 🛠️ Maintenance

> [!IMPORTANT]
> When you change the WhatsApp number or the vCard details, bump `CACHE_VERSION` in `src/scripts/reveal.js` (e.g. `'v1'` → `'v2'`). Visitors who were verified before keep the old details cached for up to 14 days otherwise.

- **Contact details** live in one place: `shared/card.js`. The card, the basic vCard and the Worker's full vCard all read from it. A push deploys both the site and the Worker.
- **WhatsApp number:** only in the Worker secret (`npx wrangler secret put WA_NUMBER`).
- **QR code:** replace `public/fen-my-id.jpeg` if the domain ever changes.
- **New external scripts or APIs:** add their origin to the CSP in `astro.config.mjs`, or the browser will block them.

## 📬 Contact

<p>
  <a href="https://fen.my.id"><img src="https://img.shields.io/badge/Website-fen.my.id-0b0d10?style=for-the-badge&logo=googlechrome&logoColor=white" alt="Website" /></a>
</p>

---

<div align="center">
<sub>© Fenton Martin. All rights reserved. Built with Astro and Cloudflare.</sub>
</div>
