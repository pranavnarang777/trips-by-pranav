# Trips planned by Pranav

A concept site plus two sample trips. Plain HTML, CSS and JavaScript, with no build step.

| Page | File |
|---|---|
| Concept (`/`) | `index.html` |
| Portugal (`/sample-trip/`) | `sample-trip/index.html` |
| Vietnam (`/sample-trip/hanoi/`) | `sample-trip/hanoi/index.html` |
| Styles, script, photos | `assets/` |

## Before you share it

1. Open `assets/site.js` and replace `YOUR_NUMBER_HERE` with your WhatsApp number: country code first, digits only, e.g. `32470123456`. The number will be visible to anyone who opens the site.
2. Check the places marked "Check…" on the trip pages.

## Preview on your computer

    python -m http.server 4173

Then open http://localhost:4173.

## Put it on GitHub Pages

The repository must be public on GitHub's free plan. Run these from this folder:

    git init -b main
    git add .
    git commit -m "Concept site and sample trips"
    gh repo create trips-by-pranav --public --source . --push

Then on GitHub, open the repository and go to **Settings > Pages**. Under "Build and deployment", choose **Deploy from a branch**, then **main** and **/ (root)**, and save.

After a minute or two it's live at https://pranavnarang777.github.io/trips-by-pranav/

To update it later:

    git add .
    git commit -m "Update"
    git push

## If the address changes

WhatsApp previews need full addresses. If you rename the repository, use Vercel or add a domain, replace `https://pranavnarang777.github.io/trips-by-pranav/` in the `og:url` and `og:image` tags of all three HTML files.

WhatsApp remembers old previews. To force a new one while testing, add `?v=2` to the link.

## Search engines

Each page has a `noindex` tag, which asks search engines not to list it. Anyone with the link can still open it. Delete that line to be found in search.

## Photos

The place and hotel photos are from Unsplash, under the [Unsplash License](https://unsplash.com/license): free to use, no credit required. To swap one, replace the file in `assets/photos/` and keep the same name. `site.jpg` is a screenshot of the Portugal sample.
