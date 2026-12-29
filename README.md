# Love Moments

React 19 scrapbook with one Table page and a custom 404. The Table displays 12 cards on desktop and 6 on mobile. Its responsive variants share 11 full stories. Opening a story keeps the current card positions and flip states. Close it with the × button, Escape or a click outside the reader.

## Run locally

The local server reads `SITE_PASSCODE` and `SESSION_SECRET` from the private `.env.local` file or process environment. Quote the passcode in the file because an unquoted # starts a comment. The server fails closed if credentials are missing. Use Node.js 22 and run `npm ci` followed by `npm run dev`. Open http://localhost:5173/. The development server rebuilds on changes to `src/` or `resources/`. Refresh the browser after the build completes.

## Deploy to Vercel

Keep the repository private. Import this project with the root directory containing `vercel.json`. Configure the following server environment variables in each Vercel environment you use, including previews, then deploy.

- `SITE_PASSCODE` holds the passcode. Enter its raw value in the Vercel dashboard without surrounding quotes. A long, unique random value is safer for internet access.
- `SESSION_SECRET` is a separate high-entropy signing secret. Generate a fresh value with `openssl rand -hex 32`. Rotating it invalidates existing sessions.

The build puts only robots.txt in `dist/`. Vercel routes the site through `api/site.js`, which reads protected files from `private-build/`. Never publish the project root, `resources/`, or `private-build/` as static files. Keep secrets out of Git. Remove any earlier unprotected deployments if they exist.

The browser receives an HTTP-only signed cookie for one hour. Lock scrapbook clears the cookie on that browser. It cannot recall images already viewed or saved. The app limits failed sign-ins to five per ten minutes per IP and server process. Use Vercel Firewall for deployment-wide throttling of POST requests. After deploying, verify direct image access returns 401 without a session and works after signing in.

## Verify changes

- `npm run check` builds the site and checks route links, local assets, styles, motion files and client entry points.
- `npm run preview` serves the last build with the same passcode check.
- `npx playwright install chromium` followed by `npm test` runs the build checks and browser tests. To use an installed Google Chrome on macOS, run `CHROME_CHANNEL=chrome npm test` instead. The browser tests use port 5199 by default. Set `TEST_PORT` to select another port.

## Editing guide
- `src/routes.json` — Table and 404 routes.
- `src/pages/home/` — table layout, cards, image props and hero.
- `src/components/` — reusable footer/clock/record-player/layout fragments, deduplicated by content. Each `layout.jsx` imports its sections. `MemoryCard.jsx` manages flip state, hover, keyboard controls and drag behavior. Card instances remain separate so you can edit photos, titles, dates and descriptions without modifying geometry.
- `src/data/stories.json` supplies the full text for `StoryReader.jsx`. `src/data/photos.json` lists the protected card photos. Each card passes its selected photo to the reader. The card inventory maps each responsive variant to its story.
- `src/styles/tokens.css` — 11 observed palette variables and semantic aliases; `fonts.css` points to local fonts; `styles/routes/` contains the published CSS geometry and breakpoints. The generated selectors were renamed consistently; `data-component` names provide easier semantic selectors.
- `src/js/config.js` — adjustable card angles, scales, duration, easing-related constants, drag threshold, record-player and clock settings.
- `src/js/main.js` — GSAP reveal, typed text, drag helpers, record animation, local file playback and clock.
- `src/motion/` — exact extracted public appearance metadata by route, including initial/final transform, opacity, duration, delay, spring/tween and responsive definitions; `breakpoints.json` describes active source media queries.
- `resources/assets/` — local image/icon/font files. `docs/ASSET_INDEX.json` inventories them. `resources/vendor/` — locally bundled GSAP, ScrollTrigger and Flip.
- `docs/` — recovered palette, brand guidelines, source behavior, static parity evidence and verification caveats.

## Clock and weather

After unlock, the clock uses Vercel’s approximate IP location and time zone. Local development uses ipwho.is for the local network’s city. The server requests temperature and relative humidity from [Open-Meteo](https://open-meteo.com/) using coordinates rounded to a tenth of a degree. Weather data is [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). No GPS permission is requested. VPNs and mobile networks can cause the displayed city to differ from the actual location. Readings refresh every 15 minutes. If unavailable, the clock retries after a minute and uses the device time zone when needed.

## Audio

The player uses the supplied recording at `resources/assets/audio/i-think-they-call-this-love.mp3`. To replace it, update the source file in that directory. Rebuild and refresh. Tap the record to start looping playback, then tap again to pause. Without that file the player opens the local audio picker. Only include audio in a deployment if you have permission to share it.

## Reference comparison

The original project was reconstructed from a published frontend. Its private editor, backend and exact spring implementation were unavailable. The React conversion uses the local reconstruction as its baseline. The historical reference notes in `docs/` describe that earlier work. The optional `npm run parity -- --quick` compares against the external reference and requires network access and Playwright Chromium.

## Rights and privacy
This reference includes publicly published personal photos and diary text. Public availability is not permission to commercially reuse or redistribute them. Keep this local reconstruction private unless you have authorization, replace those photos/text with your own content, and comply with template, font, logo and third-party asset licenses. Review the GSAP license at https://gsap.com/standard-license/ before distributing.
