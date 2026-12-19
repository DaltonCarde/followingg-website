# Followingg

An interactive front-end prototype for turning LinkedIn company page followers into a lead list. The Open Pass design follows a continuous alpine landscape from the gondolas above the lead explorer to the snow trail below the footer.

![Followingg landing page with the gondolas and sample lead explorer](docs/preview.png)

## Run locally

Extract the ZIP or clone this repository. Open **[index.html](index.html)** in a modern browser. Keep `assets`, `scripts` and `styles` beside it. No installation, build, API key or account is required.

## Try the demo

1. Choose **Try the demo** or use the Northstar Labs example under **Get started**.
2. Search for a location, toggle the email filter and open a row for the profile details.
3. Select the leads you want and export the CSV. The fixed [sample CSV](assets/sample.csv) shows all eleven fields.
4. Under **Pick your route**, switch between Company Followers, Filtered Followers and Targeted Search. Try the volume calculator and select a question on the Trail Guide sign.

## What is connected

The demo validates company page links in the browser, displays three fictional profiles and generates selected CSV rows locally. Entering a new company changes the preview label. It does not look up LinkedIn accounts, fetch followers or save orders.

Login, order, pricing, service and policy links open pages on `followingg.co`. The support link opens an email app. Verify those destinations, pricing and service terms before launch. For live results, connect the form and export flow to the existing application and keep any service credentials on the server.

## Editing guide

| File | What to edit |
| --- | --- |
| [index.html](index.html) | Page copy, links, lead explorer markup, service descriptions, FAQ answers and inline SVG drawings |
| [styles/base.css](styles/base.css) | Layout, components and responsive rules |
| [styles/panorama.css](styles/panorama.css) and [styles/alpine.css](styles/alpine.css) | Layering, sky, slopes and mountain details |
| [styles/arosa.css](styles/arosa.css) and [styles/fonts.css](styles/fonts.css) | Typography, font files and type scale |
| [styles/footer.css](styles/footer.css) | Footer position, foreground peaks and transition from the Trail Guide |
| [scripts/sample.js](scripts/sample.js) | Fictional rows used by the demo and selected CSV export |
| [scripts/app.js](scripts/app.js) | Forms, filters, export, pricing calculation and hero animation |
| [scripts/scenes.js](scripts/scenes.js) | Train, route selection, pricing lift and Trail Guide interactions |
| [scripts/landscape.js](scripts/landscape.js) and [scripts/type.js](scripts/type.js) | Landscape alignment and curved heading |
| [assets/brand](assets/brand) and [assets/images](assets/images) | SVG logos and the six landscape layers |

The animated SVG elements live in the HTML so the scripts can move individual parts. Preserve their IDs and the script load order when integrating the page. The background stays still. The animations respect the browser's reduced motion setting.

The font files are bundled with their [licenses](assets/fonts/licenses). The preview image in `docs` is for this README only.
