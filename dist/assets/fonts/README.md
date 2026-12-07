# Self-hosted fonts (Phase H)

Replace Google Fonts dev fallback in `src/partials/head.html` with these files.

## Files needed

Download WOFF2 from Google Fonts or Fontsource, place here:

| File | Weight | Use |
|------|--------|-----|
| `poppins-600.woff2` | 600 SemiBold | headings |
| `poppins-700.woff2` | 700 Bold | headings |
| `poppins-800.woff2` | 800 ExtraBold | hero H1 |
| `inter-400.woff2`   | 400 Regular | body text |
| `inter-500.woff2`   | 500 Medium | nav, labels |
| `inter-600.woff2`   | 600 SemiBold | buttons, strong |

## @font-face template (paste into main.css in Phase H)

```css
@font-face {
  font-family: 'Poppins';
  src: url('/assets/fonts/poppins-800.woff2') format('woff2');
  font-weight: 800; font-style: normal; font-display: swap;
}
/* …repeat for each weight */
```

Then remove the Google Fonts `<link>` tags from `src/partials/head.html`.
