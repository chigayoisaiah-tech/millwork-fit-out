# Millwork Fit-Out website

Static 4-page site for Millwork Fit-Out (Johannesburg custom millwork and interior fit-out).

| Page | File |
|---|---|
| Home + About | `index.html` |
| Services | `services.html` |
| Our Work (gallery) | `our-work.html` |
| Get a quote | `quote.html` |

Shared styles are in `css/style.css`, scripts in `js/`. Project photos are in `img/`.

## Changing details

- **Phone / WhatsApp / email**: `js/site.js` (top of the file) and the contact links in each page.
- **Gallery photos**: add the image to `img/`, then add a line to `js/projects.js` with the file name, title, description and category.

## Quote form

The form has two buttons:

- **Send on WhatsApp** opens WhatsApp to +27 84 871 9053 with the customer's details filled in.
- **Send by email** posts the form to info@millworks.co.za through FormSubmit (formsubmit.co), so no server is needed.
  The first time someone sends the form, FormSubmit emails info@millworks.co.za an **Activate** link. Click it once and
  every request after that arrives as an email. Until then, the form shows the customer a fallback (email app,
  WhatsApp, or copy the message).

## Hosting

Plain HTML, CSS and JS with no build step. It runs on GitHub Pages, Netlify or any free static host.
