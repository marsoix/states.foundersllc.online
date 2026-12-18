# FoundersLLC States

Static, editorial-style directory for **states.foundersllc.online** covering LLC formation costs, annual reports, privacy, and registered agent rules across all 50 US states.

## Stack

- Astro (static site generation)
- TypeScript
- Tailwind CSS
- `@astrojs/sitemap` for the sitemap index

## Commands

```bash
npm install
npm run dev
npm run check
npm run build
npm run preview
```

The production build is written to `dist/`.

## Structure

```text
src/
  components/       Header, footer, and affiliate bridge
  data/states.json  Typed 50-state dataset
  layouts/          Shared page shell and SEO metadata
  lib/states.ts     Data helpers, privacy copy, related-state logic
  lib/metrics.ts    Cost estimates, 50-state baselines, and comparisons
  lib/editorial.ts  Non-resident, compliance, and decision-guide copy
  pages/
    index.astro     Master directory with vanilla-JS search, filters, and sorting
    [slug].astro    50 statically generated state guides
    404.astro
  styles/global.css Tailwind entry point and design tokens
  types/state.ts    StateRecord and privacy types
public/
  favicon.svg
  robots.txt
```

## Content notes

- Fees and state rules change. Every guide includes a reminder to verify current requirements with the state before filing.
- Three- and five-year estimates include the filing fee plus recurring reports. Registered agent fees, taxes, local licenses, and professional services are excluded and called out separately.
- Privacy ratings describe public filing exposure. No US state guarantees complete anonymity, and federal beneficial ownership rules may require disclosures.
- The site links to `https://foundersllc.online` for LLC agent comparisons.
