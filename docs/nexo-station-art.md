# Nexo interactive room artwork

Approved v1 desktop contact-column illustration, not a replacement for the existing vendor portrait or merchandise panels. Native service navigation remains the fallback.

## Art contract

- 4:3 WebP, recommended 1600 × 1200, no text or baked-in UI. Keep the four stations clearly distinguishable at small sizes.
- Upper left: trade counter and merchant; upper right: inspection bench; lower left: maintenance workbench; lower right: contract files/archivist desk.
- Keep station objects within their quadrants; place the principal silhouettes above the bottom label strip of each quadrant.
- Use the established warm, worn industrial Nexo aesthetic. No painted stock counts or promises of availability.
- Approved v1 asset: `https://pub-f0be1794299649a098887e77cc80047e.r2.dev/art/nexo/v1/nexo-stations-v1.webp`. It is the default when no override is set (including an empty Actions variable). Use `VITE_NEXO_STATION_ART_URL` to supply a different versioned HTTPS asset, or set it to `off` to restore native navigation explicitly. Prototype CI passes this variable into Vite at build time. Changing the variable requires a new validated build of main and the normal Infra staging promotion; it does not change an already deployed bundle. For local builds, use the same environment variable. The binary stays in R2; never commit it to Git.

The existing buttons own mode selection, focus and pressed state. Artwork is decorative and does not intercept clicks. Missing, invalid or failed images retain the existing service navigation. Below 1000 px the existing mobile navigation is retained.

## Acceptance

Check all four service transitions using mouse and keyboard, ensure the selected label remains legible, and capture real artwork at 1280 and 1728 px. Check existing navigation at 360/390/430 px and the fallback with blocked image delivery. No trade or contract authorization changes.
