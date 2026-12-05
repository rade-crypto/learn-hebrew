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

## Publish it (Netlify, free)

1. Sign in at https://app.netlify.com with the GitHub account.
2. "Add new site" → "Import an existing project" → GitHub → pick `learn-hebrew`.
3. Branch: the repository's branch. Leave the build command empty (`netlify.toml` already sets
   the publish folder to the root). Deploy.
4. Project overview → "Customize" → "Manage project name and cover image" → `naucihebrejski`. The site is then at
   https://naucihebrejski.netlify.app.

Every push to the branch publishes the site again.

## Editing the log

Each day in `js/data.js` looks like this:

```js
{"d":"2026-02-03","a":["2h audio + 2h udžbenik …","2h audio + 2h textbook …"],"h":12.5}
```

`a` is the activity, `b` Biblical Hebrew, `n` a note, each as `[Serbian, English]`. `h` is the
approximate number of hours that day, used only to colour the calendar.
