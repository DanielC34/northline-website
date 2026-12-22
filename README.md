# Northline — Website

A static multi-page website for **Northline**, a freight visibility product.
Home, Products, Solutions, Pricing, Resources and a working Dashboard demo.
No build step, no backend, no dependencies — just HTML, CSS, JS, local fonts and photos.

## Live site

[View the live Northline site](https://silly-meringue-df58ff.netlify.app/)

## Run it locally

**Option 1 — just open it.** Double-click `index.html` in any browser. Everything
(fonts, CSS, JS, images) is local and referenced with relative paths.

**Option 2 — serve it (recommended, closest to production):**

```bash
cd northline-site
python3 -m http.server 8000
# then visit http://localhost:8000
```

Any static server works the same way (`npx serve .`, `php -S localhost:8000`, etc.).

## Deploy it

This folder is deployment-ready as-is. Pick any static host:

- **Netlify Drop** — drag this folder onto https://app.netlify.com/drop
- **GitHub Pages** — upload the folder to a repo, enable Pages on the branch
- **Vercel / Cloudflare Pages / any Apache or nginx host** — upload the folder as a static site

No environment variables, no build command, no server config needed.

## What's inside

```
index.html        Home
products.html     Products
solutions.html    Solutions
pricing.html      Pricing
resources.html    Resources
dashboard.html    Dashboard (interactive demo)
assets/
  css/style.css   Design system
  js/app.js       Interactions (nav, modals, filters, pricing toggle)
  fonts/          Inter, Fraunces, IBM Plex Mono (local files)
  images/         Port / vessel / warehouse photography
```

## Notes

- The dashboard runs entirely in the browser — its data is demo content, not a backend.
- Forms (trial, sales, newsletter) show a confirmation state; wire them to your
  email provider or CRM before launch.
- To restyle or edit copy, edit the HTML directly or regenerate from the
  `build_site.py` generator kept with the design workspace.
