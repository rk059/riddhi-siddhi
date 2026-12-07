# DESIGN.md – Riddhi Siddhi Packers & Movers (Design 02 – Modern Conversion)

> Design system for the production site. The approved visual reference is `concept-2/index.html` from the Phase 1 previews. When in doubt, match that file.
> Personality: **warm, friendly, confident, conversion-first.** Every screen should make it easy to Call, WhatsApp or request a quote.

---

## 1. Brand foundation

### 1.1 Logo
- Source: the client's original 720×720 PNG (square artwork on a brushed-grey background). **Use unchanged.** Do not recolour, redraw, remove the background or crop into the artwork.
- All ready-made sizes live in **`src/assets/logo/`** (served at `/assets/logo/`). See `assets/logo/README.md`. Do not resize the logo in CSS from a larger file; use the matching size.
- The header and footer files already have the circle frame (and the saffron ring for the header) built in, so **no CSS `border-radius` or `box-shadow` ring is needed**.

#### Which file to use where
| Place | File | Displayed size |
|---|---|---|
| Header (all devices) | `web/logo-header-58.webp` + `srcset` 116 (2x) and 174 (3x) | 58×58 |
| Header ≤640 px | same files | 48×48 (`width:48px;height:48px`) |
| Footer | `web/logo-footer-80.webp` + 160 (2x) | 80×80 |
| About / Contact content | `web/logo-256.webp` (512 for 2x) | ≤256 |
| Schema `logo` | `web/logo-512.png` | – |
| Favicon | `favicon/favicon.ico`, `favicon-32.png`, `favicon-16.png` | – |
| iOS home screen | `app-icons/apple-touch-icon.png` | 180 |
| Android / PWA | `app-icons/site.webmanifest` (192, 512, maskable 512) | – |
| Open Graph / WhatsApp link preview | `social/og-image-1200x630.jpg` | 1200×630 |
| Social profiles and covers | `social/profile-*`, `social/cover-*` | per platform |

#### Header markup
```html
<a href="/" class="brand" aria-label="Riddhi Siddhi Packers & Movers – Home">
  <picture>
    <source type="image/webp" srcset="/assets/logo/web/logo-header-58.webp 1x, /assets/logo/web/logo-header-116.webp 2x, /assets/logo/web/logo-header-174.webp 3x">
    <img src="/assets/logo/web/logo-header-58.png" srcset="/assets/logo/web/logo-header-116.png 2x" width="58" height="58" alt="Riddhi Siddhi Packers & Movers logo" fetchpriority="high">
  </picture>
</a>
```

#### `<head>` icons and social image (in `partials/head.html`)
```html
<link rel="icon" href="/assets/logo/favicon/favicon.ico" sizes="48x48">
<link rel="icon" type="image/png" sizes="32x32" href="/assets/logo/favicon/favicon-32.png">
<link rel="icon" type="image/png" sizes="16x16" href="/assets/logo/favicon/favicon-16.png">
<link rel="apple-touch-icon" href="/assets/logo/app-icons/apple-touch-icon.png">
<link rel="manifest" href="/assets/logo/app-icons/site.webmanifest">
<meta name="theme-color" content="#172554">
<meta property="og:image" content="https://www.riddhisiddhipackersmovers.com/assets/logo/social/og-image-1200x630.jpg">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Riddhi Siddhi Packers & Movers – Safe, Fast, Reliable – Aslali, Ahmedabad">
<meta name="twitter:card" content="summary_large_image">
```
Also copy `favicon/favicon.ico` to the site root (`public/favicon.ico`), because some browsers request `/favicon.ico` directly.

- Always include the `alt` text and `width`/`height`.
- If the client later supplies a transparent PNG/SVG logo, regenerate the whole `logo/` set from it. Keep the file names the same so no code changes are needed.

### 1.2 Colours from the logo
| Logo element | Colour |
|---|---|
| Roof, arc, "Packers & Movers" ribbon | Red |
| Arc, cartons | Saffron / yellow |
| Truck body, man, tagline | Navy |
| "Riddhi Siddhi" lettering | Green (used only as the WhatsApp/success green) |
| Background | Brushed grey (not used in the UI) |

---

## 2. Design tokens (`:root` in `main.css`)

```css
:root{
  /* Brand */
  --red:#E02424;        /* primary CTA, highlights, icons */
  --red-d:#B91C1C;      /* CTA hover / pressed */
  --red-50:#FEE2E2;     /* icon tiles, pills */
  --red-25:#FFF5F5;     /* selected tab background */
  --sun:#FBBF24;        /* secondary CTA, FREE badge, step numbers */
  --sun-200:#FDE68A;    /* large step numerals, placeholder tags */
  --navy:#172554;       /* headings, dark sections, footer */
  --navy-300:#A5B4FC;   /* small text on navy */
  --navy-100:#C7D2FE;   /* footer body text */
  --wa:#1FAF5A;         /* WhatsApp buttons/FAB only */
  /* Neutrals */
  --ink:#111827;        /* body text */
  --body-2:#4B5563;     /* secondary paragraph text */
  --muted:#6B7280;      /* captions, helper text */
  --line:#ECECEC;       /* borders */
  --field:#FAFAFA;      /* input background */
  --cream:#FFF8EC;      /* warm section background */
  --white:#FFFFFF;
  /* Type */
  --font-head:'Poppins',system-ui,sans-serif;
  --font-body:'Inter',system-ui,sans-serif;
  /* Radius */
  --r-sm:12px; --r-md:16px; --r-lg:20px; --r-xl:24px; --r-pill:999px;
  /* Shadow */
  --sh-card:0 20px 40px -20px rgba(224,36,36,.35);
  --sh-form:0 40px 80px -30px rgba(23,37,84,.35);
  --sh-cta:0 10px 24px -10px var(--red);
  /* Layout */
  --wrap:1180px; --gutter:4vw;
  --sec-y:90px; --sec-y-sm:64px;
  --header-h:78px;
  /* Motion */
  --ease:cubic-bezier(.2,.7,.2,1); --t-fast:.2s; --t-reveal:.7s;
}
```

### Colour usage rules
- **Red** = the main action (Get a Free Quote, Submit) and a highlighted word in headings. Do not use red for long text.
- **Saffron** = secondary action on red/navy backgrounds, the "FREE" badge, step numbers. Never put white text on saffron; use `--navy` text.
- **Navy** = all headings, the quick-contact band, the footer.
- **Green** = WhatsApp only.
- Section backgrounds alternate: white → cream → white → navy band. Never put two cream sections next to each other.
- Contrast: body text on white/cream ≥ 4.5:1 (ink and body-2 both pass). Muted grey only for text ≥ 13 px that is not essential.

---

## 3. Typography

| Role | Font | Weight | Size (desktop → mobile) | Line height | Notes |
|---|---|---|---|---|---|
| H1 (hero) | Poppins | 800 | `clamp(36px,4.8vw,58px)` | 1.15 | letter-spacing −0.02em; one highlighted word in `--red` |
| H2 (section) | Poppins | 700 | `clamp(28px,3.4vw,42px)` | 1.15 | navy |
| H3 (card) | Poppins | 600 | 18px | 1.3 | navy |
| Form title | Poppins | 700 | 26px | 1.2 | |
| Pill / eyebrow | Poppins | 600 | 13px | 1 | red on `--red-50`, pill shape |
| Body | Inter | 400 | 16–17px | 1.6 | `--ink` / `--body-2` |
| Lead paragraph | Inter | 400 | 17–18px | 1.6 | `--muted` / `--body-2` |
| Small / helper | Inter | 500 | 13–14px | 1.5 | `--muted` |
| Buttons | Inter | 600 | 15–16px | 1 | |
| Phone number (header) | Inter | 700 | 16px | 1.2 | navy |

- Self-host WOFF2 (Latin subset): Poppins 600/700/800, Inter 400/500/600. `font-display:swap`. Preload Poppins 800 and Inter 400.
- Indian English spelling ("organised", "colour"). Use the en dash (–) in ranges and titles.

---

## 4. Layout and grid

- Container: `width:min(var(--wrap), 92vw); margin:auto`.
- Section padding: `var(--sec-y)` top/bottom (desktop), `var(--sec-y-sm)` at ≤ 640 px.
- Section header (centred): pill → H2 → lead, `max-width:640px`, 50 px gap below.
- Breakpoints: **1024 px** (tablet: nav collapses, 2-column grids) and **640 px** (mobile: 1 column, bottom action bar).

| Block | ≥1025 | 641–1024 | ≤640 |
|---|---|---|---|
| Hero | 2 cols (copy 1.05fr / form .95fr) | 1 col (form below copy) | 1 col |
| Services grid | 3 cols | 2 cols | 1 col |
| Process steps | 5 cols | 2 cols | 1 col |
| Testimonials | 3 cols | 2 cols | 1 col |
| About / Contact | 2 cols | 1 col | 1 col |
| Quick band | 3 cols | 3 cols | 1 col (stacked) |
| Footer | 1.3fr + 3 × 1fr | 2 cols | 1 col |

---

## 5. Components

### 5.1 Header (sticky)
- Height 78 px (64 px at ≤640 px), white, `box-shadow:0 1px 0 var(--line)`, `position:sticky; top:0; z-index:60`.
- Left: logo (`logo-header-*` files, see §1.1). Right: nav links (500 weight, hover → red), phone block (round red-50 icon 38 px + "Call us now" label + number), red pill "Get a Free Quote" button.
- ≤1024 px: hide the phone block and header CTA, show the hamburger; the menu slides down from under the header (white, items separated by `--line`), `aria-expanded` toggled; closes on link click and Esc.
- Services and Locations become dropdowns on desktop (white panel, `--r-md`, `--sh-form`, 2-column list for services) and accordions in the mobile menu.

### 5.2 Buttons (all pill-shaped)
| Variant | Background | Text | Hover |
|---|---|---|---|
| `.btn-red` (primary) | `--red` + `--sh-cta` | white | `--red-d`, translateY(−2px) |
| `.btn-sun` | `--sun` | navy | brightness 1.05, lift |
| `.btn-wa` | `--wa` | white | brightness 1.07, lift |
| `.btn-line` | white, 2 px navy border | navy | navy background, white text |

Padding 15×26 px, radius `--r-pill`, gap 10 px between icon and label, 44 px minimum height. Icons 20 px SVG from the sprite. Focus: `outline:3px solid var(--sun); outline-offset:2px`.

### 5.3 Pill / eyebrow
`.pill` – red-50 background, red text, Poppins 600 13 px, padding 8×14, radius pill, 16 px below.

### 5.4 Hero
- Background: `linear-gradient(180deg,var(--cream),#fff)` + a decorative saffron circle at the top right (560 px, opacity .18). No other gradients.
- Left: pill ("Packers & Movers · Aslali, Ahmedabad") → H1 → paragraph (max 540 px) → CTA row (Get a Free Quote / Call Now / WhatsApp) → 3 green-tick benefits → photo (radius `--r-lg`, ~220 px high).
- Right: **quote form card** (§5.5).

### 5.5 Quote form card (main conversion element)
- White, radius 22 px, padding 34 px (24 px mobile), border `--line`, shadow `--sh-form`.
- "FREE" badge: saffron pill at the top-right edge, Poppins 800 12 px, letter-spacing .1em.
- Title "Free Moving Quote" + helper "Takes less than a minute. No obligation."
- **Move-type tabs** (radio buttons styled as tiles): Home / Office / Vehicle, 3 equal columns, icon + label, selected = red border + `--red-25` background + red icon.
- Fields in 2-column rows: Name + Mobile · From + To · Date + Size (1 BHK…Office). Inputs: radius 12 px, 1.5 px `--line` border, `--field` background, focus = navy border + white background.
- Full-width red submit button "Get My Free Quote →". Note line under it (privacy reassurance + response message).
- Validation: inline error text in red under the field, `aria-invalid`, mobile must match `^[6-9]\d{9}$`.
- On success → redirect to `/thank-you/`.

### 5.6 Quick-contact band
Navy full-width strip, 3 equal links (Call · WhatsApp · Visit office), each with a 48 px rounded-square icon (white 10 % background, saffron icon), small label in `--navy-300` and a bold 18 px Poppins value. Dividers `rgba(255,255,255,.12)`.

### 5.7 Service card
- Horizontal layout: 54 px cream icon tile (radius 16, red icon 26 px) + text.
- White, radius 18 px, padding 28 px, 1 px `--line` border.
- Hover: border transparent, `--sh-card`, translateY(−4px).
- Content: H3 → 14 px muted description → red "Get quote →" link (links to the service page on the production site).

### 5.8 Why-choose-us item
White row card (radius 16, padding 18×20), red-50 44 px icon tile on the left, H3 16 px + 14 px text. Hover: translateX(6px). Shown inside the cream About section next to a large photo (radius 24).

### 5.9 Process step
White card, radius 18, 1 px border, padding 26×20; large numeral `01–05` in `--sun-200` Poppins 800 40 px at the top right; red 32 px icon; H3 16 px; 14 px text.

### 5.10 CTA banner
Red block, radius 26 px, padding 50 px (30 px mobile), white H2 + subline on the left, saffron "Get a Free Quote" + WhatsApp buttons on the right; wraps on small screens.

### 5.11 Location chips
Pill links with a 1.5 px `--line` border, red pin icon, navy 600 text; hover → red border + red text. Centred, wrapping, 12 px gap. Caption: "Proposed service areas from our Aslali office."

### 5.11.1 Service-area directory (Locations page + Ahmedabad page)
- Four zone groups, each a white card (radius 18, 1 px border, padding 24): heading in Poppins 600 18 px navy with a red pin icon ("South Ahmedabad", "West Ahmedabad", "North Ahmedabad", "East Ahmedabad"), then the area chips from §5.11.
  - South: Narol · Vatva · Maninagar
  - West: Paldi · Satellite · South Bopal · Shela · Sarkhej
  - North: Gota · Chandkheda
  - East: Nikol · Vastral
- Layout: 4 columns ≥1025 px, 2 columns tablet, 1 column mobile.
- Above the groups: a highlighted "Our office: Aslali Circle" chip (saffron background, navy text) so users see where moves start from.
- Below: city chips (Sanand, Gandhinagar, Vadodara, Surat) under a "Across Gujarat" heading, plus the caption "Service areas – our only office is at Aslali Circle, Ahmedabad."
- Area names are always in title case (South Bopal), never all caps.

### 5.11.2 Header "Our Locations" mega-dropdown
Desktop: a white panel (radius 16, `--sh-form`, padding 24) with 5 columns: the 4 Ahmedabad zones + "Gujarat cities". Each column has a 13 px uppercase muted heading and 15 px navy links (hover red). A "View all locations →" link at the bottom right. Mobile menu: accordion "Our Locations" → zone sub-groups.

### 5.11.3 "Nearby areas" block (area pages)
A cream strip before the CTA banner: H2 "Nearby areas we serve" + 3 area chips + an "Ahmedabad" chip + a "View all areas" text link.

### 5.12 Testimonial card
Cream background, radius 20, padding 28; 5 stars (only show when the real rating is known; otherwise grey); quote text in `--body-2`; name in bold navy; context line (service · city) in muted text. A placeholder tag (saffron-200, uppercase 11 px) must stay until reviews are real. **Hide the section entirely if there are no real reviews at launch.**

### 5.13 FAQ (new for production – same style family)
Accordion using `<details>/<summary>`: white card, radius 16, 1 px border, 18×22 px padding; summary in Poppins 600 17 px navy with a red "+" icon that rotates 45° when open; answer in 16 px `--body-2`. One open at a time is optional, not required.

### 5.14 Breadcrumb (new)
Above the H1 on inner pages: 14 px muted text, separator "›", current page in navy 600, links hover red. Sits inside a slim cream page-header band.

### 5.15 Inner page header (new)
Cream band (`--cream`), padding 56 px / 40 px mobile: breadcrumb → pill → H1 (`clamp(32px,4vw,48px)`) → lead → CTA row. Optional compact quote form on the right on desktop for service and city pages.

### 5.16 Contact block
Two cards on cream: left = details (red-50 42 px icon tiles + label + value; map below, radius 16, 220 px); right = message form (same inputs as §5.5) with Send + WhatsApp buttons.

### 5.17 Footer
Navy, padding 70 px top / 100 px bottom (space for the mobile bar). Columns: logo + one line · Quick Links · Services · Locations. Headings Poppins white; links `--navy-100`, hover saffron. Bottom row: © year, Privacy Policy · Terms & Conditions, border-top `rgba(255,255,255,.1)`.

### 5.18 Floating WhatsApp button (desktop/tablet)
60 px green circle, bottom-right 20 px, white 30 px icon, soft pulse animation (2.4 s; disabled with `prefers-reduced-motion`). `aria-label="Chat on WhatsApp"`. Hidden at ≤640 px (the bottom bar replaces it).

### 5.19 Mobile action bar (≤640 px)
Fixed bottom, white, top shadow; 3 equal items with icon + 12 px label: **Call** (red), **WhatsApp** (green), **Free Quote** (saffron background, navy text). Add `padding-bottom: env(safe-area-inset-bottom)`. Add bottom padding to `body` so content isn't hidden behind it.

---

## 6. Iconography
- Line icons, 24×24 viewBox, `stroke-width:1.8`, round caps/joins, `currentColor`. Delivered as one SVG sprite (`<use href="#i-name">`). Do not use emoji or icon fonts.
- Set from Phase 1: truck, home, building, pinpath, route, car, bike, box, dolly, warehouse, shield, tape, users, clock, smile, phone, mail, chat, check, arrow, menu, close, quote, calendar, clipboard, star, image. Add `plus`, `chevron-down` and `whatsapp` (official glyph allowed for the WhatsApp button only).
- Service → icon: Household = home · Office = building · Local = pinpath · Domestic = route · Car = car · Bike = bike · Packing = box · Loading = dolly · Warehousing = warehouse.

---

## 7. Imagery
- **Client photos:** the client's images are in `src/assets/images/client/`. Before using them: rename to descriptive kebab-case (e.g. `team-loading-truck-ahmedabad.jpg`), resize to the sizes below, export WebP + JPG, and strip EXIF/GPS data. Keep the untouched originals in `src/assets/images/client/originals/` and don't deploy that folder.
- Real photos of the client's own trucks, team and jobs (preferred). Stock only if royalty-free (Unsplash / Pexels) and Indian context; no other company's branding visible.
- Treatment: natural colour, no filters; radius `--r-lg` / `--r-xl`; object-fit cover.
- Sizes: hero 1200×800 (WebP ≤ 200 KB), cards 800×600 (≤ 120 KB), OG image 1200×630 with logo + "Packers & Movers in Ahmedabad".
- Alt text describes the image, e.g. "Riddhi Siddhi team loading packed cartons into a truck in Ahmedabad". No keyword stuffing.

| Slot | Photo needed |
|---|---|
| Home hero | Family / crew on moving day, or branded truck being loaded |
| About | Crew loading the branded truck |
| Each service page | Photo specific to that service (car on carrier, office crates, etc.) |
| Contact | Office exterior at Bijal Business Centre |

---

## 8. Motion
- Scroll reveal: elements with `.reveal` fade up 18 px over `--t-reveal`, triggered once by IntersectionObserver (threshold .12). Stagger grid items by 60 ms.
- Hover: lift (−2 to −4 px) + shadow on buttons and cards, `--t-fast`.
- WhatsApp FAB pulse.
- All motion disabled under `prefers-reduced-motion: reduce`.
- No parallax, no carousels/auto-sliders, no loading spinners on page load.

---

## 9. Voice and copy
- Short, warm and direct, in the second person ("your move", "we'll call you back").
- Each CTA is a verb: "Get a Free Quote", "Call Now", "Chat on WhatsApp", "Send Enquiry".
- Repeat the key promise: free quote, safe packing, clear pricing, on-time delivery.
- Allowed claims: only the tagline (Safe · Fast · Reliable) and the descriptive service promises. **Not allowed** without client proof: numbers of years/moves/trucks, "No. 1", "best", "insured", "certified", "award-winning", "lowest price".

---

## 10. Accessibility checklist
- Skip link "Skip to content" as the first focusable element.
- All interactive elements reachable by keyboard; visible focus ring (saffron outline).
- Form inputs have `<label>` (visually hidden is fine) and `autocomplete` (`name`, `tel`, `email`).
- `tel:` links use the full international format `tel:+91XXXXXXXXXX`.
- Icons in buttons are `aria-hidden="true"`; icon-only buttons have `aria-label`.
- Minimum tap target 44×44 px; no text smaller than 12 px.
