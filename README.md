# Hi, I'm Frame

![A small white star in a yellow cap walks through the six pages of the site](media/readme/tour.webp)

This is my portfolio for a Project Manager internship. A small white star in a yellow cap walks you through it: who I am, five projects, a hackathon, an event I ran, and a postcard you can write to me on.

Everything you see in 3D is modelled in code. There are no model files, no stock pictures and no build step.

## Things to play with

Every page has one thing to touch, and no two pages share the same trick. The mouse pointer is a blue arrow that turns yellow over anything you can press or drag. Tap an empty bit of sky too.

| Page | Try this |
| --- | --- |
| Home | Pull the star and let go. Turn the ring of icons; it is also the menu. Throw the floating toys around. |
| About | The star stands on my courses. Pull a block and the tower sways, or press **Shake the blocks**. |
| Projects | Pick a card and the whole scene changes. Feed the piggy bank, book a seat, send the plane round, tap the box of shirts, find a time that suits everyone. Coins, tables, clouds and shirts can be pulled. |
| Competition | The rain really stops at the umbrella. Drag to tilt it, tap to fold it. |
| Activities | Tap a station and its crew hops. The megaphone calls all six stations in turn. |
| Contact | Write on the ruled lines. The button opens the card in Gmail, ready to send to me. |

| | |
| --- | --- |
| ![About: the star stands on a pyramid of course blocks](media/readme/about.jpg) | ![Projects: the star between stacks of coins, beside the project cards](media/readme/projects.jpg) |
| ![Competition: an umbrella keeps the copy dry](media/readme/competition.jpg) | ![Activities: six stations with their crews](media/readme/activities.jpg) |

![Contact: a postcard with the star as its stamp](media/readme/contact.jpg)

On a phone the scene moves to the top and the text sits on a white panel below it.

![Home, Projects, Competition and Contact on a phone](media/readme/phone.jpg)

## Run it

You need [Node.js](https://nodejs.org) 20.11 or newer for the small preview server, and an internet connection, because Three.js and the font load from their CDNs.

```bash
node server.mjs
```

Then open <http://localhost:5180>. Opening `index.html` straight from the disk shows the text but not the 3D scene, because browsers block modules on `file://`.

To publish the site, copy `index.html`, `css`, `js`, `scene` and `media` to any static host. This copy is set up for GitHub Pages at <https://nantapat-phu.github.io/web-portfolio/>. If it moves, change the address in the two `og:` tags in `index.html`, because link previews need a full web address.

## Check it

| Address | What it does |
| --- | --- |
| `/?check` | Runs the scene's own tests. The tab title turns to `PASS` or `FAIL`, and the console lists each result. |
| `/?at=5.6` | Freezes the picture 5.6 seconds in, just after the intro. Handy for screenshots. |
| `/#projects` | Skips the intro and goes straight to a page. |

`?check` plays the same 15 seconds of input twice and compares both the numbers and the pixels. It also drags the star, taps it, picks a project card and scrolls to the last page.

## How it is built

Plain HTML, CSS and JavaScript, with [Three.js](https://threejs.org) as the only library.

- **The page comes first.** `index.html` holds all the content. If WebGL or the CDN is missing, the scene is left out and the page still reads from top to bottom.
- **One scene, six pages.** A single canvas sits behind the page. Scrolling moves a number from 0 to 5, and the star, the sets and the sky follow it. The number holds still around each page, so nothing moves while you read.
- **Each page is a set.** The files in `scene/sets` all have the same shape: where the star stands, what can be touched, how to move one step, how to draw. Adding a page means adding a file.
- **Same input, same picture.** The scene moves in fixed steps of 1/120 second and uses no random numbers. That makes it testable, and it is why scrolling down and back up gives you the same view.
- **The library cannot change under us.** The version is pinned and the browser checks its hash before running it.
- **Motion is optional.** There is a pause button on every page. If your system asks for reduced motion, the site starts paused.
- **You press Send yourself.** A static site cannot send email, so the card opens as a finished message in Gmail, addressed to me. On a phone, or without Gmail, it opens in your own mail app. Nothing you write passes through another service.

## Where things are

```
index.html          all the content
css/site.css        colours, type and layout for wide, narrow and sideways screens
js/                 the page without the scene
  main.js             starts the page, then loads the scene if it can
  stops.js            where each page comes to rest
  picker.js           project cards
  logo.js             the logo that leads back home
  nav.js              the menu: a slim bar, or one button on phones
  postcard.js         the postcard, and how it opens in Gmail
scene/              the 3D part
  kit.js              camera, light, pointer, fixed time step, ?check and ?at
  main.js             the story: how the star moves from page to page
  sky.js              the sky behind every page
  star.js             the star: shape, cap, faces, poses
  cast.js             fur, materials, lettering, small props
  icons.js            the toy icons
  sets/               one file per page, plus shared parts
media/              favicon, the mouse pointer, share image, pictures for this file
server.mjs          local preview only
```

## Credits

- [Three.js](https://github.com/mrdoob/three.js) 0.187.0, MIT licence
- [Gabarito](https://fonts.google.com/specimen/Gabarito) from Google Fonts, SIL Open Font License 1.1

The star, the icons and the scenery were made for this site.
