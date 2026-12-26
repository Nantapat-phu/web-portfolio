# Brief: finish the portfolio

This file replaces every earlier brief. Where it disagrees with an earlier message, this file wins.

A motion-3D portfolio used to apply for a Project Manager internship. Due 30 December 2026. The owner is away: do not stop to ask. Make the sensible choice, record it in the pull request, and keep going until every box under "Done" is ticked. Talk to the owner in Thai. Everything in the repository (code comments, commits, docs, pull request) and on the site is in English.

## Where things are

- The real site is `drafts/d.html` with `drafts/d.js`, `kit.js` (loop), `star.js` (character), `icons.js` (toy icons), `cast.js` (props). Everything else in `drafts/` and the root `index.html`, `scene.js`, `style.css` is an old draft.
- Run `node server.mjs`, open `http://localhost:5180/drafts/d.html`. `?check` must set the tab title to PASS. `?at=5.6` freezes the picture after the intro.

## Settled, do not change

- The white short-fur star with the yellow F cap, its poses, and the intro.
- Home: drawn sky with fluffy clouds, chrome lettering, vinyl-toy icons in a ring that acts as the menu, no logo.
- Menu bar: plain white slab with thickness. It appears after an icon is pressed or on scrolling up, and hides on the home page and on scrolling down.
- No Skills page. Palette: blue, white, yellow. Font: Gabarito.

## The look to reach

It should read as the work of a senior designer with ten years in web and 3D motion. Nothing flat, empty, childish or boring, and nothing cluttered: easy to read, easy on the eye.

- One idea per page that belongs to its content and can be touched, dragged or tilted. No two pages share the same trick.
- The star tells the story from page to page as the visitor scrolls. Transitions are part of the design, not a cut.
- Real depth: foreground, subject, background, contact shadows, light that matches the home page. Vary composition; do not repeat "star left, text right" five times. White grounds are welcome where they help reading.
- Motion with weight: anticipation, overshoot, settle. The scene holds still where people read.
- Projects: a card picker where choosing a card changes the whole stage.
- Contact: a postcard the visitor writes on.
- Learn principles from other sites; never copy one. No gradient text, glass cards, blurred blobs or purple-blue gradients.

## Contact: write on the postcard

The visitor types straight onto the card: message and their name, in ink on ruled lines, with visible focus, labels for screen readers and a sensible length limit. A send button opens their mail app through a `mailto:` link to nantapat.phu@gmail.com with subject and body filled in and properly encoded. The address is also visible as text with a copy button, for people without a mail app. Nothing is stored or sent anywhere else, so do not say "sent"; say that the mail app was opened.

## Content

For each work show what it was, what came out of it, and the tools. Keep copy short and plain. Numbers below come from the original reports. Never add a number, quote, logo, date or award that is not here. Items marked (assumed) are the owner's approved guesses: list them again in the pull request so they can be checked, but do not mark them on the site.

**About.** ICT student at Mahidol University, looking for a Project Manager internship. Coursework done: Python, Java, data structures and algorithms, databases and SQL, statistics with R, computer networks, computer architecture and operating systems, software engineering, web technologies (HTML, CSS, JavaScript, Node.js, React), e-commerce systems. The point: understands how software is made, so can plan with the people who build it.

**Money Pocker** (personal project, owner and project manager). A web app that turns logged spending into one answer: how much can I spend a day and still save?
Result: taken from project charter to a live release; 456 test cases written before the first line of the site, 578 now.
Tools: Next.js, React, TypeScript, Supabase (PostgreSQL), Tailwind CSS, Python, scikit-learn, Playwright, Vitest, Vercel, GitHub.
Links: https://money-pocker.vercel.app and https://github.com/nantapat-phu/money-pocker

**Thai Ticket Major** (course project, team of 5). Database design for a ticket-selling service, covering events, membership and booking. A study exercise, not work for the company: say so.
Result: business rules turned into an EER diagram, mapped to a relational schema, normalized to third normal form, with a full data dictionary.
Tools: EER modelling in Chen notation, relational mapping, normalization, SQL (assumed), draw.io (assumed).

**Ananta Airport** (course project, team of 6). Requirements and design for an airport operations system: flights, gates, baggage carousels, aircraft stands and ground staff.
Result: 67 functional and 12 non-functional requirements, use cases, data flow diagrams, a mock-up and test cases for the main flows. The owner designed and ran test cases for adding flights.
Tools: use case and data flow diagrams, test case design, Figma (assumed).

**SAITOR** (course project, team of 5). A second-hand fashion web app with a public catalog and an admin side.
Result: a working app whose 13 API routes were all tested for success and failure cases, with hashed passwords, role limits and parameterized queries.
Tools: HTML, CSS, JavaScript, Node.js, Express, MySQL, Postman.

**BookMatch** (course project, team of 6). A plan and prototype for booking sports pitches and finding a time friends share.
Result: a business plan with a three-year financial model projecting payback in month 8, and a clickable prototype for phone, tablet and desktop in Thai and English. Always write "projected".
Tools: Lean Canvas, personas, SWOT, MoSCoW, HTML, CSS, JavaScript, Excel (assumed).

**MUbrella** (Mahidol Hackathon 2026, January to March 2026, project manager and team lead). A campus umbrella-sharing concept: borrow by QR code, return to stations that check the umbrella by RFID.
Result: one of 10 teams selected for the final pitch, and an Appreciation Award.
Own work: built the team workspace in Notion, led the design thinking work, planned the revenue model, wrote the proposal, made every slide, pitched.
Tools: Notion, design thinking, revenue planning, Canva (assumed).

**Freshman welcome event** (sole head of activities).
Result: six game stations designed and run, with a crew of more than 50 people.
Own work: rules, flow, scoring and documents for all six games; room layouts; equipment and decoration lists; budget and purchasing; recruiting, assigning and leading the crew; running the day.
Tools: Google Sheets (assumed), run sheets, budget tracking.

For the four course projects write "we" for results. The owner's role in them is not known beyond what is stated here, so never name one.

## Privacy

The only personal contact detail allowed is the email address above. No phone, student ID, address, photos of people, teammates' names, course report files, or private workspace links. Check the final tree and every commit message before pushing. The repository stays private.

## Engineering rules

- Plain HTML, CSS and JavaScript with Three.js 0.187.0 from jsDelivr with integrity hashes. No build step, no new site dependencies. Reuse the shared files before writing new code.
- The scene is deterministic: fixed time step, no unseeded randomness. Keep the pause button, reduced motion, keyboard use, and content that reads without WebGL.
- Known defects to fix: on phones a direct link such as `#projects` stops about 90 px too high, and the pause button covers the bottom of the Activities card.
- Work on a branch. Commit and push after each page so nothing is lost.

## Check each page

In a real headless browser (install one outside the repository if needed), at 1280x800, 933x987 and 390x844: look at the screenshots by eye and redo the page if it looks plain or crowded; `?check` is PASS; no console errors; no horizontal scroll; no 3D over text; scrolling down and back gives the same picture; frame time is reasonable. If a check cannot run, say so. Never report it as passed.

## Then dress the repository

- Move the finished site to the root (`index.html` plus a few clearly named folders). Remove the unused drafts; git history keeps them. Translate all remaining Thai comments to English.
- README worth opening: a cover image, screenshots or a short animation of the real site, what can be played with, how it is built and why, structure, how to run and check it, credits and licences for font and library. No invented badges or claims.
- Add a page title, description, favicon and share image. Remove this brief at the very end.

## Done

- [ ] About, Projects, Competition, Activities and Contact finished to the look above and checked
- [ ] Copy matches the facts above; assumed tools listed in the pull request
- [ ] Postcard can be written on and opens a filled-in email
- [ ] No personal data except the email address; no Thai left in the tree
- [ ] Site at the root, unused drafts removed, README finished
- [ ] Everything pushed, and one pull request into `main` with screenshots, choices made, and what could not be verified

Do not merge, deploy, or change the repository's visibility.
