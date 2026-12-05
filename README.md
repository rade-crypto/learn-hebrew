# Kako sam naučio hebrejski za 9 meseci / How I learned Hebrew in 9 months

A static website (Serbian and English) built from the Notion page of the same name: a daily study
log from June 2025 to June 2026, a month-by-month explanation, a summary, and the resources used.

The globe switch at the top of the page changes the language. The choice is remembered in the
browser, and a link can open a given language with `?lang=sr` or `?lang=en`.

## Files

| File | What it holds |
| --- | --- |
| `index.html` | All page text, in both languages side by side (`lang="sr-Latn"` and `lang="en"`) |
| `css/style.css` | Styles, including light and dark themes |
| `js/data.js` | The daily log: one entry per day, each text as `[Serbian, English]` |
| `js/app.js` | Language switch, the calendar heatmap and the month-by-month log table |
| `favicon.svg` | Tab icon |

## View it locally

No build step. Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Publish it (GitHub Pages + naucihebrejski.com)

The `CNAME` file already holds the domain `naucihebrejski.com`.

1. GitHub: repository Settings → Pages → Source "Deploy from a branch", pick the branch and
   folder `/ (root)`, Save. Under "Custom domain" enter `naucihebrejski.com` and Save.
2. At the domain registrar, add these DNS records:

   | Type | Name | Value |
   | --- | --- | --- |
   | A | `@` | `185.199.108.153` |
   | A | `@` | `185.199.109.153` |
   | A | `@` | `185.199.110.153` |
   | A | `@` | `185.199.111.153` |
   | CNAME | `www` | `rade-crypto.github.io` |

   Remove any other A, AAAA or CNAME records on `@` and `www` (for example a parking page).
3. When GitHub shows the DNS check as passed, tick "Enforce HTTPS" on the same Pages screen.

## Editing the log

Each day in `js/data.js` looks like this:

```js
{"d":"2026-02-03","a":["2h audio + 2h udžbenik …","2h audio + 2h textbook …"],"h":12.5}
```

`a` is the activity, `b` Biblical Hebrew, `n` a note, each as `[Serbian, English]`. `h` is the
approximate number of hours that day, used only to colour the calendar.
