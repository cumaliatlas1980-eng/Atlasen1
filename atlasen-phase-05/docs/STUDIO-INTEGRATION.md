# ATLASEN Studio integration map

## Source projects
- Commerce and fashion-house foundation: `cumaliatlas1980-eng/Atlasen1`.
- Visual storefront source: `cumaliatlas1980-eng/Deneme-site` (Vercel project `atlasen-studio`).

## Integrated into the unified storefront
- Studio's image-led campaign presentation informs the storefront hero.
- Women, unisex and signature design directions now use the verified ATLASEN media-library assets.
- The collection/product area is placed directly after the hero so the home page behaves like a fashion store rather than a journal feed.
- Design concepts are browsable from the home page and product catalogue, but are explicitly labeled as concepts and not for sale.
- The existing Atlasen1 catalogue, product detail, account, cart, checkout, admin and designer workflows remain the functional source of truth.

## Deliberately not copied
- Static demo product records are not imported as real inventory.
- Local-only wishlist or cart behavior is not substituted for the commerce backend.
- Studio-only pages are not exposed as active shop categories unless the Atlasen1 catalogue has corresponding published products.
- Brand assets and design work are reused only where they belong to ATLASEN; third-party marks and copied layouts are excluded.

## Cutover
The Studio Vercel project remains an accessible fallback while the unified Atlasen1 multi-service preview is validated. Move the production domain only after build, database, image CSP, cookie consent, product/catalogue, cart/checkout, authentication and mobile smoke tests pass.
