# Planning for electrification with renewables: report page

Single-page site for the IRENA report *Planning for electrification with renewables: The evolving role of electricity demand profiles* (December 2026).

The page is published with a passphrase gate. `index.html` is the Staticrypt-encrypted document; the plain source lives in a separate working directory and is not in this repository.

## What is served

| Path | What |
|---|---|
| `index.html` | Encrypted page. Opening it asks for the passphrase, then decrypts in the browser |
| `assets/style.css` | Design system, responsive rules |
| `assets/app.js` | ECharts configs, chart tabs, nav state |
| `assets/data.js` | Chart data extracted from the report workbook |
| `assets/echarts.min.js` | Apache ECharts, vendored |
| `assets/hero.jpg` | Cover flatlay, 2200x1477 |
| `assets/irena-logo.png` | IRENA lockup cut from the report cover |

## Charts

Seven charts, drawn live with ECharts from the AVRIL data workbook: Germany 2024 hourly demand (Figure 1), California duck curve (4), EU-27 flexibility (5), India cooling to the 2050s (13), heat pumps against the BDEW profile (14), EV charging by vehicle type (19), industry sub-sector curves (23).

## Gate

Built with Staticrypt 3.5.4 and a house template that matches the page (Figtree, IRENA blue, white card). Rebuild:

    printf 'passphrase\n' > .passphrase   # mode 600, gitignored
    python3 publish.py

That re-encrypts `index.html` from the plain source and refreshes `assets/`. The passphrase never appears in this repository or in the build log.

Limits, stated plainly: Staticrypt encrypts the document, not the assets. Anyone with the passphrase can read the data files, and a short passphrase can be brute-forced offline from the published ciphertext. It keeps the page out of casual view and search results, it is not access control.

## Notes

- No analytics, no cookies. The only external request is Google Fonts.
- `.nojekyll` keeps Pages from running Jekyll over the asset folder.
