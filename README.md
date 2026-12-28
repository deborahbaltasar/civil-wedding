<div align="center">
  <img src="readme-assets/adventure-book.gif" width="100%" alt="Our Adventure Book — Deborah and João Filipe. A softly animated scrapbook cover with floating pastel balloons carrying a paper sign that reads “the story continues”." />

  <p><a href="README.md"><strong>English</strong></a> · <a href="README.pt-BR.md">Português</a></p>
  <p><a href="#the-story">The story</a> · <a href="#inside-the-book">The experience</a> · <a href="#made-with">The craft</a> · <a href="#run-locally">Run locally</a></p>

  <h1>A wedding website too beautiful to be forgotten.</h1>
  <p>So it became a portfolio, a diary of our adventures, and a home for the chapters still to come.</p>
  <p><code>React 19</code> <code>TypeScript</code> <code>Vite</code> <code>Tailwind CSS 4</code> <code>Supabase</code></p>
  <sub>Prefer a still cover? <a href="readme-assets/adventure-book.png">Open the version without animation.</a></sub>
</div>

---

<a id="the-story"></a>

## It started with a wedding. It stayed for the story.

I built this website for our civil wedding. It had the date, the details, a gift registry, and a few secrets for guests curious enough to explore. Yes, the bride is a developer. Yes, there were Easter eggs. And yes, finding them could earn you a little gift on the big day.

Then the wedding happened. And I wasn't ready to close the tab on something made with so much care.

The invitation became a keepsake. The site became part of my portfolio. And our adventure book stayed open: for the trips we've taken, the photos still to come, the life we're building, and maybe, one day, a church wedding.

**Since 2017, and counting.**

| Chapter one | Chapter two | The next pages |
| :--- | :--- | :--- |
| An invitation to our civil wedding. | A living keepsake and a personal development project. | More photos, more adventures, more things to do together. |

<a id="inside-the-book"></a>

## A little look inside our book

Paper textures, tiny rotations, washi tape, handwritten details, and photographs that feel pinned to a page. The whole experience follows the visual language of a scrapbook.

<p align="center">
  <img src="public/images/casamento-carro.png" width="620" alt="Illustration used on the website: Deborah, João Filipe and Hulk riding together in a wedding car beneath a cluster of pastel balloons." />
  <br />
  <sub>The wedding was a chapter. The adventure is the whole book.</sub>
</p>

<table>
  <tr>
    <td width="50%" align="center">
      <img src="public/photos/historia-1-horizontal.png" width="100%" alt="Deborah and João Filipe sharing a kiss among snowy mountains, as featured in Our Story." />
      <br /><sub>Our story, in photographs.</sub>
    </td>
    <td width="50%" align="center">
      <img src="public/photos/aventura-8.jpg" width="100%" alt="Deborah and João Filipe on an illuminated swing in Lisbon, from the adventures gallery." />
      <br /><sub>Our adventures, one place at a time.</sub>
    </td>
  </tr>
</table>

*Photographs and illustrations from the website.*

### The details that make it ours

- **Our Story → Adventures → Civil Wedding → Gift Registry → Our Future.** A navigation that follows the life of the site.
- **Português, English, Español.** Flag buttons beside the theme toggle switch the interface and remember the selected language, including on the ranking page.
- **Light and dark themes.** The same scrapbook, with a different mood.
- **An Easter Egg Hall.** All eight original surprises can be revisited from their icons on `/ranking`. The wedding treats are a fond memory now. Maybe next time… 😉
- **A place for the wedding album.** The modal is ready; the photographs will join it in a future update.
- **A retired gift registry.** A thank-you note and disabled controls preserve that chapter of the wedding.
- **Room for what comes next.** Trips, Hulk, milestones, family, and growing old together.

<details>
  <summary><strong>A note from the developer bride</strong></summary>

The little gifts weren't the only reason to explore. I wanted guests to feel that every corner had been made for them: a balloon to pop, another theme to try, a photograph to linger over, a secret worth finding.

Now that the civil wedding is behind us, those surprises live in the Hall instead of interrupting the main page. You can still have a peek. The treats, however, have already had their moment. :(

</details>

<a id="made-with"></a>

## The craft behind the scrapbook

This project brings together visual design, frontend development, accessibility, localization, and a real payment integration built for the original event.

| Part | What it does |
| :--- | :--- |
| React 19 + TypeScript | Component-based pages, interactive details, and styled dialogs. |
| Vite + Tailwind CSS 4 | Development, builds, responsive layouts, and the scrapbook's visual system. |
| CSS + SVG | Botanical details, torn-paper shapes, balloons, hover effects, and motion with reduced-motion support. |
| A shared language provider | English and Spanish translations alongside the original Portuguese, localized dates and currency, and saved language preferences. |
| Supabase | Shared gift information and the Easter Egg leaderboard. |
| Supabase Edge Functions + Asaas | The original Pix checkout, webhook validation, status reconciliation, and reservation cleanup. Gifting is now closed in the interface. |

The README's animated cover is a GIF, so it can play directly on GitHub. A static alternative is linked above.

<a id="run-locally"></a>

## Open the book locally

```bash
pnpm install
cp .env.example .env.local
pnpm run dev
```

The default development port is `8443`. An existing development server can be reused.

For connected gift data and the ranking, fill in the public Supabase configuration in `.env.local`:

```dotenv
VITE_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=YOUR_PUBLIC_PUBLISHABLE_KEY
```

Without that configuration, the main page can use its local gift data; the connected ranking requires Supabase. Server credentials belong in Edge Function secrets. See [AGENTS.md](AGENTS.md) for the project's development and integration conventions.

### Checks

```bash
pnpm run test:i18n
pnpm exec tsc --noEmit
pnpm run build
git diff --check
```

The localization check covers the three languages, navigation, gift copy, album copy, ranking, and all eight Easter Egg modals.

### A few places to explore in the source

| File | What's inside |
| :--- | :--- |
| [src/App.tsx](src/App.tsx) | The scrapbook's main chapters and wedding album modal. |
| [src/index.css](src/index.css) | Paper, colors, themes, responsive rules, and animations. |
| [src/components/SiteControls.tsx](src/components/SiteControls.tsx) | Language flags and theme switch. |
| [src/i18n/](src/i18n/) | Shared language state and translation catalog. |
| [src/EasterEggRanking.tsx](src/EasterEggRanking.tsx) | The Hall, leaderboard, and explanation of the original surprises. |
| [supabase/functions/](supabase/functions/) | The event's server-side payment and reservation logic. |

## This book has an author

Made with love, code, and a few hidden surprises by **Deborah Baltasar**, for **Deborah & João Filipe**.

The photographs, the little details, and the memories all come from our own adventure book.

<p align="center">
  <img src="public/images/closing-adventure-watercolor.png" width="680" alt="The website's closing watercolor illustration: Deborah and João Filipe walking together among mountains." />
  <br />
  <strong>The best is yet to come. ♡</strong>
</p>
