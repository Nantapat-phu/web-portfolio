<p align="center">
  <a href="https://nantapat-phu.github.io/web-portfolio/"><picture>
    <source media="(prefers-color-scheme: dark)" srcset="media/readme/wordmark-dark.svg">
    <img src="media/readme/wordmark-light.svg" alt="Nantapat Phudanngua" width="440">
  </picture></a>
</p>

<p align="center">
  <a href="https://nantapat-phu.github.io/web-portfolio/"><picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="media/readme/cover.jpg">
    <source type="image/avif" srcset="media/readme/tour.avif">
    <img src="media/readme/tour.webp" alt="A small white star in a yellow PM cap walks through the site: hello, a pass with my courses, five projects, an umbrella in the rain, six game stations and a postcard." width="100%">
  </picture></a>
</p>

<p align="center">
  <a href="https://nantapat-phu.github.io/web-portfolio/"><b>Open the portfolio</b></a> &nbsp;·&nbsp;
  <a href="https://nantapat-phu.github.io/web-portfolio/#projects">Projects</a> &nbsp;·&nbsp;
  <a href="https://nantapat-phu.github.io/web-portfolio/#competition">Competition</a> &nbsp;·&nbsp;
  <a href="https://nantapat-phu.github.io/web-portfolio/#activities">Activities</a> &nbsp;·&nbsp;
  <a href="#how-it-is-built">How it is built</a> &nbsp;·&nbsp;
  <a href="https://nantapat-phu.github.io/web-portfolio/#contact">Write to me</a>
</p>

Hi, I'm Frame. I study ICT at Mahidol University and I'm looking for a Project Manager internship. This is my portfolio, and the star in the PM cap is your guide.

It walks from page to page as you scroll: who I am, five projects, a hackathon, an event I ran, and a postcard you can write to me on. Everything in 3D is modelled in code, with no model files.

## Every project gets its own stage

<a href="https://nantapat-phu.github.io/web-portfolio/#projects"><img src="media/readme/stages.jpg" alt="The star on five stages: coins and a piggy bank for Money Pocker, database tables and seats for Thai Ticket Major, a control tower and suitcases for Ananta Airport, a rail of shirts for SAITOR, and a goal with a week board for BookMatch" width="100%"></a>

Money Pocker keeps its savings in a piggy bank. Thai Ticket Major has seats to book, Ananta Airport has a plane that takes off, SAITOR has a rail of second-hand shirts, and BookMatch has a goal to shoot at. Try pressing them.

| Project | My role | What came out of it |
|---|---|---|
| [Money Pocker](https://nantapat-phu.github.io/web-portfolio/#money-pocker) | Owner and project manager | A live web app, taken all the way from a project charter ([code](https://github.com/Nantapat-phu/money-pocker)) |
| [Thai Ticket Major](https://nantapat-phu.github.io/web-portfolio/#thai-ticket-major) | Project manager, team of 5 | A database design in third normal form with a full data dictionary. A study exercise, not work for the company |
| [Ananta Airport](https://nantapat-phu.github.io/web-portfolio/#ananta-airport) | Project manager, team of 6 | 67 functional and 12 non-functional requirements, diagrams, a mock-up and test cases |
| [SAITOR](https://nantapat-phu.github.io/web-portfolio/#saitor) | Project manager, team of 5 | A working second-hand fashion app, released function by function |
| [BookMatch](https://nantapat-phu.github.io/web-portfolio/#bookmatch) | Assistant project manager, team of 6 | A business plan and a clickable prototype in Thai and English |
| [MUbrella](https://nantapat-phu.github.io/web-portfolio/#mubrella) | Project manager and team lead | Appreciation Award at Mahidol Hackathon 2026 |
| [Freshman welcome event](https://nantapat-phu.github.io/web-portfolio/#freshman-event) | Head of activities | Six game stations, run by a crew of more than 50 |

## Then there is the work behind it

<a href="https://nantapat-phu.github.io/web-portfolio/#money-pocker"><img src="media/readme/case.jpg" alt="The Money Pocker page: the project, my role, the result and the tools on the left, and a screen from the app with a short explanation on the right" width="100%"></a>

**View project** clears the stage and shows what we made: diagrams, screens, boards, slides and results. The project stays on the left while the work scrolls past on the right.

## Out of the rain

<a href="https://nantapat-phu.github.io/web-portfolio/#competition"><img src="media/readme/mubrella.jpg" alt="The MUbrella page: a large yellow and white umbrella keeps the star and the text dry. A yellow label says Appreciation Award, one of 10 teams in the final pitch" width="100%"></a>

MUbrella is an umbrella-sharing idea for the campus. We were one of 10 teams in the final pitch and took home an Appreciation Award. On the page, the rain really stops at the umbrella. Drag to tilt it, or tap to fold it and see what happens.

## Six games, more than 50 crew

<a href="https://nantapat-phu.github.io/web-portfolio/#activities"><img src="media/readme/activities.jpg" alt="The Activities page: the star with a megaphone behind six game stations, each with its own crew" width="100%"></a>

I was the only head of activities for our freshman welcome event. Tap a station and its crew hops. The megaphone calls all six.

## On a phone

<img src="media/readme/phones.jpg" alt="Three phones showing the home page, a project and the postcard" width="100%">

The stage moves to the top and the text sits below it, within reach of a thumb. The postcard opens as a finished email. You still press Send yourself, and nothing you write passes through another service.

## How it is built

Plain HTML, CSS and JavaScript. There is no build step, so the files here are the files the browser gets.

**The page comes first.** All the content is in [`index.html`](index.html). If the 3D scene can't start, the site still reads from top to bottom.

**One scene, six pages.** A single canvas sits behind the text. Scrolling moves a number from 0 to 5, and the star, the stages and the sky follow it.

**Same input, same picture.** The scene moves in fixed steps of 1/120 second and uses no random numbers, so it can be tested. Add `?check` to the address and the tab title turns to `PASS` or `FAIL`.

**Motion is optional.** If your device asks for less motion, the scene stands still until you touch it.

### The stack

| Part | Used | For |
|---|---|---|
| **Page** | HTML, CSS, JavaScript modules | Text, layout, menu, project pages and the postcard |
| **Scene** | [Three.js](https://threejs.org) 0.187.0, from a CDN with its hash checked | The star, the stages and the sky |
| **Type** | [Gabarito](https://fonts.google.com/specimen/Gabarito) | The text on the site |
| **Hosting** | GitHub Pages | Each merge to `main` goes live |

### Around the repository

| Folder | What is in it |
|---|---|
| [`index.html`](index.html) | All the content |
| [`css`](css) | Colours, type and layout: the site, the About pass, the projects and their figures |
| [`js`](js) | The page without the scene: menu, project picker, project pages, pass and postcard |
| [`scene`](scene) | The 3D part: camera and light, the star, the sky and the props |
| [`scene/sets`](scene/sets) | One file for each page, and one for each project |
| [`media`](media) | Pictures of the projects, the mouse pointer and the pictures on this page |

## Run it

You need [Node.js](https://nodejs.org) 20.11 or newer for the small preview server, and an internet connection for Three.js and the font.

```bash
git clone https://github.com/Nantapat-phu/web-portfolio.git
cd web-portfolio
node server.mjs
```

Then open http://localhost:5180. Add `?at=5.6` to freeze the picture 5.6 seconds in, which is handy for screenshots.

## Credits

[Three.js](https://github.com/mrdoob/three.js) (MIT) and [Gabarito](https://fonts.google.com/specimen/Gabarito) (SIL Open Font License 1.1). The star, the icons and the scenery were made for this site.
