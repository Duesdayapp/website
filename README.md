# duesdayapp.com

The Duesday website: plain HTML, CSS and JavaScript, no build step. Hosted free on GitHub Pages (a push to `main` goes live).

- `index.html`: the home page, built from website draft F (Dec 17).
- `colors.css`: every colour the site uses, as named values (`--fern`, `--page`, `--text`…), from the brand palette on a white page (`#F6F6F4`), with Stone Gray as the secondary colour (buttons, blocks). `--app-page` and `--app-panel` are the app's own colours, for what sits on its screenshots. The two typefaces (`--font`, `--font-second`) are here too. Change a value here and it changes everywhere; never write a colour straight into a page.
- `site.css`: the home page's look, including the phone layout (`max-width: 860px`) and the reduced-motion rules.
- `site.js`: everything that moves (the opening, the product tour, the typed headings, the waitlist form). The iPad tour and Day to day each run off one clock (`player`): they play only while on screen, a click jumps to a step and holds it for 8 seconds, then they carry on. Steps, captions, zooms and timings are in `SHOW`; the little scenes (`tutorScene`, `askScene`, `notesScene`) are placed by exact spots on the pictures, so **a new picture needs its spots checked**. Sign-ups go to Supabase through `join_waitlist()`; the live count comes from `waitlist_count()` and only shows above 100.
- `chip.js`: Chip, drawn live as a `<d-chip>` element (copied from the draft's own drawing code). He rests when he's off screen.
- `img/`: the app screenshots (WebP) and the founders' photo. Every screenshot is the real app signed in to the test account (Dec 24 and 26, 2026; the first ones are in the app repo's `docs/app-store-pictures-2027/captures`), never a drawing or a real student's account. The three tutor cards are the exception: they are drawn in the page (`.tq`) from Madeline's design. `tutor-stats-white.webp` is `tutor-stats.webp` with its page tint turned white. `<name>.webp` is the tour's full size and `<name>-m.webp` the phone's; `day-`, `tutor-` and `devices-` are crops for the rest of the page. `import-iphone.mp4` is Madeline's Instagram reel cropped to the iPhone, for Switching apps; its lines and their times are in `index.html` (`.impsteps`), so **a new video needs its times checked**.
- `add.html`: friend invite links (`/add?u=<username>` opens `duesday://add/<username>`).
- `privacy.html`, `terms.html`, `support.html`: the policies and the support page (final since Dec 23, 2026). They use `style.css`.
- `img/logo.svg` (Fern, for the top of the pages), `img/logo-light.svg` (for dark backgrounds): the main logo, exactly as drawn in Madeline's "Duesday logo set".
- `favicon.svg`, `icon-*.png`, `apple-touch-icon.png`, `og.png`: the Fern logo. After changing one of these, a `.css` or a `.js`, raise its `?v=` number in the pages so visitors get the new one.

To look at it on this Mac: `python3 -m http.server 8080` in this folder, then open localhost:8080.

The Supabase key in `site.js` is the **publishable** key, which is meant to be public. Never put a secret key here.
