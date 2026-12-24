# duesdayapp.com

The Duesday website: plain HTML, CSS and JavaScript, no build step. Hosted free on GitHub Pages (a push to `main` goes live).

- `index.html`: the home page, built from website draft F (Dec 17).
- `site.css`: the home page's look, including the phone layout (`max-width: 860px`) and the reduced-motion rules.
- `site.js`: everything that moves (the opening, the product tour, the typed headings, the waitlist form). Sign-ups go to Supabase through `join_waitlist()`; the live count comes from `waitlist_count()` and only shows above 100.
- `chip.js`: Chip, drawn live as a `<d-chip>` element (copied from the draft's own drawing code). He rests when he's off screen.
- `img/`: the app screenshots and the founders' photo (JPEGs, sharp at 2x on a 1440-wide screen).
- `add.html`: friend invite links (`/add?u=<username>` opens `duesday://add/<username>`).
- `privacy.html`, `terms.html`, `support.html`: the policies and the support page (final since Dec 23, 2026). They use `style.css`.

The Supabase key in `site.js` is the **publishable** key, which is meant to be public. Never put a secret key here.
