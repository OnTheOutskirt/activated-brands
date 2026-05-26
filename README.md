# Amazon Listing Mockup

Desktop-only mock of an Amazon product detail page (PDP), plus an admin panel to edit all listing content.

## Pages

| File | Purpose |
|------|---------|
| `index.html` | Customer-facing Amazon PDP mock |
| `admin.html` | Upload/edit images, videos, copy, A+ content, brand story, reviews, pricing |

Data is stored in the browser via `localStorage` and shared between both pages.

## Run locally

ES modules require a local server (opening `index.html` directly may block imports):

```bash
cd "c:\Users\adamj\Desktop\OTO Projects\ActivatedBrandsAmazon"
python -m http.server 8080
```

Then open:

- Listing: http://localhost:8080/index.html
- Admin: http://localhost:8080/admin.html

## Listing sections (matches real Amazon PDP)

- Header & sub-navigation
- Image gallery with thumbnail hover
- Title, brand store link, ratings, badges
- Price, Subscribe & Save, coupons
- Accordions: Top highlights, Item details, Product details
- Buy box (sticky): delivery, quantity, Add to Cart / Buy Now
- Frequently bought together
- Related products carousel
- Product videos with playlist
- Important information (safety, ingredients, legal, sustainability)
- A+ Content banners (Product Description)
- From the Brand carousel (static background + slides)
- Customer reviews

## Admin

Use **Save Listing** after edits. Upload product images, A+ banners, brand background, and videos. Reset restores the default Drops of Nature sample data.
