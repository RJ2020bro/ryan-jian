# Ryan Jian, personal site (v2)

A multi-page static site: plain HTML, CSS and vanilla JavaScript. No build step, no frameworks, no external JS libraries. Fonts (Fraunces, Geist, Geist Mono) load from Google Fonts and fall back to system fonts.

## Pages

| File | What it shows |
|---|---|
| `index.html` | Hero with the interactive EEG demo, "currently" panel, research reel, "Try it" carousel, builds scroller, awards strip, music teaser with video, photo strip |
| `research.html` | All 10 research projects: question, methods, results, status, collaborators, tools, interactive figures; papers and talks |
| `projects.html` | Grid of project case studies |
| `portfolio.html` | Maker portfolio (the link for MIT RSI's portfolio question): a numbered index, then one engineering-notebook spread per project (facts margin; Problem, What I built with my part marked, How it works, Evidence, What I would change next, Links; a photo strip that opens the lightbox). Sticky mini-index on wide screens, no pointer effects (`data-calm`), and a print stylesheet that prints one project per page |
| `project.html?id=<id>` | One template for every project detail page: live and source buttons, figures, a photo strip, previous/next links |
| `launch.html` | "Try it": a snap-scrolling carousel of live projects (Open live, Source) and a plain list of every link |
| `gallery.html` | Every photo and video: filter (Research, Builds, Leadership, Music, Art, Fun, China trip, Taiwan trip), grid or strip layout, URL state (`?g=music&view=strip`), lightbox with swipe and video |
| `fun.html` | Life outside the lab: a collage of sports, piano for fun, art, hiking, travel, NJROTC and campus haircuts |
| `archive.html` | "Everything": search, multi-select categories, year filter, sort, list/timeline views, shareable URL state, result count |
| `awards.html` | Awards grouped by field, with level badges only where a source states the level |
| `leadership.html` | Clubs, the nonprofit, events and service, with scale numbers and a photo strip |
| `music.html` | Upcoming concerto, the Barum performance video, competitions, concerts, outreach, teaching, and a photo strip |
| `academics.html` | Scores, AP exams, current courses, skills matrix linked to projects |
| `about.html` | Bio, contact, interests, links, portrait (when present), and a printable CV generated from the data file (print it, or "Save as PDF" from the print dialog) |
| `404.html` | Not-found page |

## Assets

- `assets/data.js`: the single source of truth. Every page renders from `window.RJ`.
- `assets/site.js`: shared runtime (nav, theme, search palette, hover cards, copy email, back to top, reading progress, reveals) and the page renderers.
- `assets/figures.js`: diagrams and interactive figures (EEG demo, Kresling fold, BioShip map, safety gate, Breathing Ground, charts) plus tile art.
- `assets/style.css`: all styles, including the print stylesheet for the CV. Palette values live in two blocks at the top (light is the default, dark is optional). Type is Bricolage Grotesque (display and interface) with Newsreader (reading text), from Google Fonts.
- `assets/heroes.js`: the hero for each page (EEG trace on Home, cell field on Research, film strip on Projects, trophy shelf on Awards, piano keys on Music, mosaic on Gallery, polaroids and travel map on Life, and so on).
- `assets/ux.js`: image wipes, photo tilt, magnetic buttons, cursor ring, back-to-top progress ring, and the `?` shortcut sheet.
- `assets/photos/thumbs/`: 600px copies used in grids, strips and polaroids, plus `manifest.js` listing which photos exist. After adding photos, regenerate both with a short Python PIL script (resize every `assets/photos/*.jpg` to 600px wide into `thumbs/`, then write `window.RJ_THUMBS = {file: [w, h]}` to `thumbs/manifest.js`). A photo that is not in the manifest shows its placeholder frame.
- `assets/photos/`: drop photos here (see the slot list below).
- `assets/video/`: video clips and their poster images.
- `projects/hero.js`: the prebuilt 3-D hero scenes for the project pages (three.js bundled in; the scene code is at the end of the file). Each scene picks a quality tier (`?quality=low|medium|high` overrides it) and an adaptive governor steps effects down when frames are genuinely slow; the canvas shows its level in `data-quality`. The governor has unit tests: `node --test tests/hero-governor.test.mjs` (Node 18 or newer).

There is no resume PDF in the site. The source PDF mentions a partnership the site is not supposed to name, so the site links only the printable CV on `about.html`. If you make a clean PDF later, put it at `assets/Ryan_Jian_Resume.pdf` and add a link next to the Print button in `about.html`.

## Adding or editing an entry

Open `assets/data.js` and add an object to the `entries` array. It shows up in the archive, the search palette, the printable CV, and any page that filters by its category.

```js
{
  id: 'unique-id',                 // used for links: archive.html#e-unique-id
  title: 'What it is',
  org: 'Organization',             // may contain {o:org-id} tokens
  role: 'Your role',               // may contain {p:person-id} tokens
  start: '2026-09',                // 'YYYY-MM', 'YYYY', or null if undated
  end: 'present',                  // 'present', a date, or null for a single moment
  category: ['research'],          // first one is the primary category; any of:
                                   // research engineering leadership service music athletics
                                   // award publication academics conference travel
  tags: ['EEG', 'Python'],
  summary: 'One to three sentences: what it is, my role, what I did, and the concrete result. Shown on every view (one-line clip with expand where space is tight).',
  details: ['Bullet', 'Bullet'],
  numbers: ['28 participants'],    // key figures, shown in archive details
  links: [{ label: 'Repo', url: 'https://...' }],
  people: ['xiwei-wu'],            // ids from RJ.people (powers hover cards)
  featured: false,                 // featured awards appear on the home page strip

  // optional
  when: 'Fall 2026',               // display text that overrides the computed date
  status: 'ongoing',               // ongoing | planned | pending | upcoming | in preparation | submitted
  project: 'emotif',               // id of a project detail page this belongs to
  page: 'research',                // preferred page for jump links: research projects awards leadership music academics about
  level: 'national',               // award level badge, only if a source states it
  place: '1st',                    // award placement shown large
  field: 'science'                 // award group: science engineering computing music athletics academics
}
```

Other collections in `data.js`:

- `people` and `orgs`: names and notes for hover cards. Reference them in any text as `{p:id}` or `{o:id}`, optionally `{p:id|Custom label}`.
- `research`: the 10 research sections (question, methods, results, status, collaborators, tools, `figures`).
- `projects`: project detail pages (problem, built, results, `mine`, tools, `figures`, links, optional `hero` photo filename shown in the page header). Order sets previous/next.
- `currently`: the home page "currently" panel.
- `portfolio`: the spreads on `portfolio.html`, in page order. Most text is pulled from `projects`, `research` and `entries`; each item also lists its figures, evidence figures (`stats`), photos (3 to 5 files), and optional `didnt` and `next`, which appear only when set.
- `launch`: the "Try it" cards (title, kicker, one line, `live`, `source`, `project`). `live: null` shows only the Source button. The card drawings come from `RJFig.preview(id)` in `figures.js`.
- `photoSlots`, `gallery`, `photoGroups`: the photo system, described below.
- `academics`, `skills` (skills matrix; `projects` lists where each skill was used), `leadership` (scale figures), `awardFields`, `interests`.

Figure ids available in `figures` arrays: `eeg`, `emotif-pipeline`, `emotif-faceshare`, `emotif-stress`, `emotif-leak`, `coh-funnel`, `coh-distance`, `kresling`, `swarm-workflow`, `nss-systems`, `flexiv-rig`, `breathing`, `renata`, `aimi`, `leukemia`, `nt-arch`, `safety-gate`, `bioship-map`, `robosub`, `drone`, `tweb-flow`.

## To do

- YouTube and Instagram links: set the two `url: null` entries in `profile.links` in `assets/data.js`, and replace the two "soon" spans marked `TODO(Ryan)` in the HTML files (hero on `index.html` and the footer on every page).
- Photos: add files to `assets/photos/` using the slot list above.

## Photos

Every gallery on the site (home strip, `gallery.html`, each project page, music, leadership) reads from `photoSlots` and `gallery` in `assets/data.js`.

Each slot starts as a placeholder frame that names the photo that belongs there. To fill one, save the file in `assets/photos/` with the exact filename below. The page tries to load it when the frame scrolls near the screen (`loading="lazy"` too); if the file is there the photo replaces the placeholder, and if not the placeholder stays. Nothing else needs editing, though it is worth updating the slot's `alt` and `caption` to describe the real photo. Landscape photos crop to 4:3 frames and portrait-orientation photos to 3:4; wide tiles on the gallery page crop wider. `pos` in a slot sets the crop focus (CSS object-position), and `zoom` on a portrait sets how close the hero and About crops are. The hero uses `portrait.jpg`; About uses `portrait-suit.jpg` and falls back to `portrait.jpg` (set by `data-portrait` in the HTML). Keep files under about 400 KB (for example 1600 px wide, JPEG quality 80).

| Filename | What belongs there | In place? | Shown on |
|---|---|---|---|
| `portrait.jpg` | Portrait of Ryan | yes | Home hero, About (fallback); gallery: All |
| `emotif-world.jpg` | Emotif running live | yes | Emotif closed-loop system page; gallery: Research |
| `emotif-headset.jpg` | Testing Emotif at school | yes | Emotif closed-loop system page; gallery: Research |
| `emotif-headset-2.jpg` | A classmate trying the headset | yes | Emotif closed-loop system page; gallery: Research |
| `emotif-session.jpg` | A testing session | yes | Emotif closed-loop system page; gallery: Research |
| `neurotendrils-ryan.jpg` | Ryan with the robot arm | yes | NeuroTendrils Suite page; gallery: Builds |
| `neurotendrils-arm.jpg` | Robot arm and safety-gate screen | yes | NeuroTendrils Suite page; gallery: Builds |
| `neurotendrils-arm-2.jpg` | The robot arm | yes | NeuroTendrils Suite page; gallery: Builds |
| `neurotendrils-dev.jpg` | The Suite in VS Code | yes | NeuroTendrils Suite page; gallery: Builds |
| `neurotendrils-poster.jpg` | Congressional App Challenge 2026 | yes | NeuroTendrils Suite page; gallery: Builds |
| `neurotendrils-thumb.jpg` | Brain signals to AI to a real robot | yes | NeuroTendrils Suite page; gallery: Builds |
| `ocsef-stage.jpg` | OCSEF 2026 awards ceremony | yes | Bioresorbable robotic swarm page; Awards; gallery: Research |
| `ocsef-medal.jpg` | OCSEF 2026 awards ceremony | yes | Bioresorbable robotic swarm page; Awards; gallery: Research |
| `ocsef-group.jpg` | OCSEF 2026 awards ceremony | yes | Bioresorbable robotic swarm page; Awards; gallery: Research |
| `ocsef-photo.jpg` | OCSEF 2026 awards ceremony | yes | Bioresorbable robotic swarm page; Awards; gallery: Research |
| `renata-talk.jpg` | Team Renata outreach talk | yes | Leadership; gallery: Research, Leadership |
| `renata-talk-2.jpg` | Team Renata outreach talk | yes | Leadership; gallery: Research, Leadership |
| `renata-outreach-microscope.jpg` | Students at the microscope | yes | Leadership; gallery: Research, Leadership |
| `renata-outreach-audience.jpg` | The outreach audience | yes | Leadership; gallery: Research, Leadership |
| `spaceapps-team-call.jpg` | Team working call | yes | The Breathing Ground page; Leadership; gallery: Builds, Leadership |
| `bioship-gameplay.jpg` | BioShip voyage | yes | BioShip page; gallery: Builds |
| `latw-hosts.jpg` | Meet Your Hosts | yes | Leadership; gallery: Leadership |
| `latw-presenting.jpg` | What is LA Tech Week? | yes | Leadership; gallery: Leadership |
| `latw-hackathon.jpg` | LA Tech Week Hackathon | yes | Leadership; gallery: Leadership |
| `latw-room.jpg` | The hackathon room | yes | Leadership; gallery: Leadership |
| `latw-setup.jpg` | Projector and laptop | yes | Leadership; gallery: Leadership |
| `iexplore-concert.jpg` | An iExplore concert | yes | Music; Leadership; gallery: Music, Leadership |
| `piano-home.jpg` | Grand piano | yes | Music; Life; gallery: Music, Fun |
| `art-lotus.jpg` | Lotus flowers | yes | About (Art); Life; gallery: Art, Fun |
| `art-jojo.jpg` | Fan art | yes | About (Art); Life; gallery: Art, Fun |
| `art-dragonite.jpg` | Whiteboard sketch | yes | About (Art); Life; gallery: Art, Fun |
| `fun-haircut-1.jpg` | Campus haircut | yes | Life; gallery: Fun |
| `fun-haircut-2.jpg` | Campus haircut | yes | Life; gallery: Fun |
| `fun-haircut-3.jpg` | Campus haircut | yes | Life; gallery: Fun |
| `fun-haircut-4.jpg` | Campus haircut | yes | Life; gallery: Fun |
| `ulp-soka-sign.jpg` | ULP at Soka University | yes | gallery: Research |
| `ulp-outreach-lab.jpg` | Family science outreach | yes | Leadership; gallery: Research, Leadership |
| `ulp-outreach-lab-2.jpg` | Family science outreach | yes | Leadership; gallery: Research, Leadership |
| `ulp-impower-award.jpg` | IMPOWER award | yes | Awards; gallery: Research |
| `cooking-cheese-bread.jpg` | Cheese bread | yes | Life; gallery: Fun |
| `cooking-tomahawk.jpg` | Tomahawk steak | yes | Life; gallery: Fun |
| `friends-hoco-photobooth.jpg` | Homecoming photobooth strips | yes | Life; gallery: Fun |
| `friends-hoco-1.jpg` | Homecoming 2026 | yes | Life; gallery: Fun |
| `friends-hoco-2.jpg` | Homecoming 2026 | yes | Life; gallery: Fun |
| `friends-hoco-3.jpg` | Homecoming 2026 | yes | Life; gallery: Fun |
| `friends-hoco-4.jpg` | Homecoming 2026 | yes | Life; gallery: Fun |
| `misc-dog-walk.jpg` | Walking the dogs | yes | Life; gallery: Fun |
| `misc-dog-nap.jpg` | Dog napping | yes | Life; gallery: Fun |
| `art-whiteboard-dragon.jpg` | Whiteboard dragon | yes | About (Art); Life; gallery: Art, Fun |
| `robosub-vehicle.jpg` | The RoboSub vehicle | yes | RoboSub page; gallery: Builds |
| `aimi-xray.jpg` | Pneumonia detection on a chest X-ray | yes | gallery: Research |
| `tweb-club-fair.jpg` | TWEB club fair booth | yes | TWEB student web studio page; Leadership; gallery: Leadership |
| `iexplore-club-fair.jpg` | IExplore at the club fair | yes | Music; Leadership; gallery: Leadership, Music |
| `travel-golden-gate.jpg` | Crissy Field | yes | Life; gallery: Fun |
| `travel-sf-palace.jpg` | Palace of Fine Arts | yes | Life; gallery: Fun |
| `travel-sf-columns.jpg` | Palace of Fine Arts columns | yes | Life; gallery: Fun |
| `travel-rodin.jpg` | Rodin pose | yes | Life; gallery: Fun |
| `travel-bear.jpg` | Bear statue | yes | Life; gallery: Fun |
| `travel-bear-2.jpg` | Bear statue | yes | Life; gallery: Fun |
| `travel-apple-park.jpg` | Apple Park | yes | Life; gallery: Fun |
| `travel-apple-park-rainbow.jpg` | Apple Park | yes | Life; gallery: Fun |
| `misc-apple-park-meet.jpg` | Apple Park event | yes | Life; gallery: Fun |
| `portrait-suit.jpg` | Formal portrait | yes | About; gallery: All |
| `nss-isdc.jpg` | Presenting at ISDC 2026 | yes | The Ad Astra Project page; gallery: Builds |
| `neurotendrils-booth.jpg` | NeuroTendrils booth | yes | NeuroTendrils Suite page; gallery: Builds |
| `neurotendrils-booth-demo.jpg` | NeuroTendrils demo | yes | NeuroTendrils Suite page; gallery: Builds |
| `neurotendrils-booth-sign.jpg` | Making the booth sign | yes | NeuroTendrils Suite page; gallery: Builds |
| `robosub-build.jpg` | Late-night build | yes | RoboSub page; gallery: Builds |
| `robosub-pool-test.jpg` | Pool testing | yes | RoboSub page; gallery: Builds |
| `robosub-thrusters.jpg` | Thrusters | yes | RoboSub page; gallery: Builds |
| `robosub-pool.jpg` | Competition pool | yes | RoboSub page; gallery: Builds |
| `robosub-team-village.jpg` | Team Village map | yes | RoboSub page; gallery: Builds |
| `aimi-xray-2.jpg` | Pneumonia detection, second result | yes | gallery: Research |
| `iexplore-performance.jpg` | Performing for residents | yes | Music; Leadership; gallery: Music, Leadership |
| `art-fanart-group.jpg` | Fan art | yes | About (Art); Life; gallery: Art, Fun |
| `aimi-shirt.jpg` | AIMI swag | yes | Life; gallery: Fun |
| `nss-ad-astra-logo.jpg` | The Ad Astra Project logo | yes | project page header; The Ad Astra Project page; gallery: Builds |
| `nss-award-stage.jpg` | First Place on stage | yes | The Ad Astra Project page; Awards; gallery: Builds |
| `nss-ad-astra-team.jpg` | The Ad Astra team | yes | The Ad Astra Project page; gallery: Builds |
| `nss-banners.jpg` | NSS banners at ISDC | yes | The Ad Astra Project page; gallery: Builds |
| `nss-hoot-gibson.jpg` | With Hoot Gibson | yes | The Ad Astra Project page; gallery: Builds |
| `nss-isdc-audience.jpg` | ISDC session | yes | The Ad Astra Project page; gallery: Builds |
| `nss-badge.jpg` | ISDC badge | yes | The Ad Astra Project page; gallery: Builds |
| `nss-dc-team.jpg` | Lincoln Memorial Reflecting Pool | yes | The Ad Astra Project page; Life; gallery: Builds, Fun |
| `drone-medals.jpg` | Drone team with medals | yes | REC Foundation Aerial Drone page; Life; gallery: Builds |
| `drone-team-table.jpg` | Pit table | yes | REC Foundation Aerial Drone page; gallery: Builds |
| `drone-hall.jpg` | Competition hall | yes | REC Foundation Aerial Drone page; gallery: Builds |
| `drone-course.jpg` | Flight course | yes | REC Foundation Aerial Drone page; Life; gallery: Builds |
| `drone-course-troy.jpg` | Drone course at Troy | yes | REC Foundation Aerial Drone page; gallery: Builds |
| `ocsefhacks-prizes.jpg` | OCSEFHacks prizes | yes | Awards; gallery: Builds |
| `ocsefhacks-team.jpg` | OCSEFHacks team | yes | Awards; gallery: Builds |
| `ocsef-ryan.jpg` | OCSEF certificate | yes | Bioresorbable robotic swarm page; Awards; gallery: Research |
| `robosub-auv-table.jpg` | AUV on the workbench | yes | RoboSub page; gallery: Builds |
| `robosub-config.jpg` | Configuring the AUV | yes | RoboSub page; gallery: Builds |
| `neurotendrils-booth-demo-2.jpg` | NeuroTendrils booth | yes | NeuroTendrils Suite page; gallery: Builds |
| `design-cardboard-prototypes.jpg` | Cardboard prototypes | yes | gallery: Builds |
| `science-club-biobowl.jpg` | National Biology Bowl round | yes | Leadership; gallery: Leadership |
| `iexplore-residents.jpg` | Performing for residents | yes | Music; Leadership; gallery: Music, Leadership |
| `piano-home-duet.jpg` | Piano lesson at home | yes | Music; gallery: Music |
| `swim-meet-mtsac.jpg` | Swim meet | yes | Life; gallery: Fun |
| `swim-meet-mtsac-2.jpg` | Swim meet | yes | Life; gallery: Fun |
| `swim-team-pool.jpg` | Teammates in the pool | yes | Life; gallery: Fun |
| `swim-team-pool-2.jpg` | Teammates in the pool | yes | Life; gallery: Fun |
| `swim-team-pool-3.jpg` | Teammates in the pool | yes | Life; gallery: Fun |
| `swim-team-friends.jpg` | After a meet | yes | Life; gallery: Fun |
| `swim-team-bus.jpg` | The team bus | yes | Life; gallery: Fun |
| `fun-badminton.jpg` | Badminton | yes | Life; gallery: Fun |
| `friends-formal.jpg` | Formal | yes | Life; gallery: Fun |
| `fun-pie-prep.jpg` | Pie fundraiser, before | yes | Life; gallery: Fun |
| `fun-pie-face.jpg` | Pie fundraiser, after | yes | Life; gallery: Fun |
| `njrotc-friends.jpg` | NJROTC and boba | yes | Life; gallery: Fun |
| `misc-dog-belly.jpg` | Belly up | yes | Life; gallery: Fun |
| `cooking-tomahawk-2.jpg` | Sliced tomahawk | yes | Life; gallery: Fun |
| `misc-fullerton-chinese-school.jpg` | Community event talk | yes | Life; gallery: Fun |
| `drone-sd-trophies.jpg` | San Diego trophies | yes | REC Foundation Aerial Drone page; Awards; Life; gallery: Builds |
| `drone-sd-team.jpg` | Troy NJROTC drone squad | yes | REC Foundation Aerial Drone page; Awards; Life; gallery: Builds |
| `drone-sd-trophy.jpg` | Team with trophy | yes | REC Foundation Aerial Drone page; Awards; gallery: Builds |
| `drone-sd-group.jpg` | Troy team | yes | REC Foundation Aerial Drone page; Awards; gallery: Builds |
| `drone-practice.jpg` | Drone practice | yes | REC Foundation Aerial Drone page; gallery: Builds |
| `robosub-home-build.jpg` | Kitchen-table build | yes | RoboSub page; gallery: Builds |
| `design-keychain.jpg` | 3D-printed keychain | yes | gallery: Builds |
| `piano-mtac-trophy.jpg` | MTAC Theme Festival trophy | yes | Music; Awards; gallery: Music |
| `piano-carol.jpg` | Carol of the Bells | yes | Music; Leadership; Life; gallery: Music, Leadership |
| `piano-recital-friends.jpg` | At a recital | yes | Music; gallery: Music |
| `travel-nasa-houston.jpg` | Space Center Houston | yes | Life; gallery: Fun |
| `travel-rocks.jpg` | Seawall pose | yes | Life; gallery: Fun |
| `friends-hoco-selfie.jpg` | Troy Warriors selfie | yes | Life; gallery: Fun |
| `friends-holiday-arch.jpg` | Holiday lights | yes | Life; gallery: Fun |
| `fun-badminton-2.jpg` | Jump smash | yes | Life; gallery: Fun |
| `fun-badminton-3.jpg` | Clear | yes | Life; gallery: Fun |
| `cooking-ribeye.jpg` | Seared ribeye | yes | Life; gallery: Fun |
| `robosub-2025-ryan-pool.jpg` | In the competition pool | yes | project page header; RoboSub page; gallery: Builds |
| `robosub-2025-dive.jpg` | AUV lowered into the pool | yes | RoboSub page; gallery: Builds |
| `robosub-2025-wiring.jpg` | Wiring the penetrators | yes | RoboSub page; gallery: Builds |
| `robosub-2025-auv.jpg` | AUV on the team table | yes | RoboSub page; gallery: Builds |
| `robosub-2025-pool-test.jpg` | In-water testing | yes | RoboSub page; gallery: Builds |
| `robosub-2025-tent.jpg` | Team tent | yes | RoboSub page; gallery: Builds |
| `robosub-2025-pool.jpg` | Competition pool | yes | RoboSub page; gallery: Builds |
| `robosub-v1-auv.jpg` | Earlier AUV build | yes | RoboSub page; gallery: Builds |
| `robosub-frame-home.jpg` | Frame assembly | yes | RoboSub page; gallery: Builds |
| `drone-course-troy-2.jpg` | Drone course at Troy | yes | REC Foundation Aerial Drone page; gallery: Builds |
| `iexplore-dec2024.jpg` | IExplore Senior Performance | yes | Music; Leadership; gallery: Music, Leadership |
| `cooking-tomahawk-3.jpg` | Tomahawk steak | yes | gallery: Fun |
| `cooking-basque-cheesecake.jpg` | Basque cheesecake | yes | Life; gallery: Fun |
| `friends-hoco-5.jpg` | Homecoming 2026 | yes | Life; gallery: Fun |
| `friends-hoco-6.jpg` | Homecoming 2026 | yes | gallery: Fun |
| `friends-bikes.jpg` | Bike ride | yes | Life; gallery: Fun |
| `misc-rocket-trail.jpg` | Rocket launch trail | yes | Life; gallery: Fun |
| `fun-model-kit.jpg` | Model kit | yes | Life; gallery: Fun |
| `travel-china-eeg-exhibit.jpg` | EEG exhibit | yes | Emotif closed-loop system page; Life; gallery: Fun, Research |
| `travel-china-quantum-exhibit.jpg` | Quantum computer model | yes | Life; gallery: Fun |
| `china-greatwall.jpg` | Great Wall at Mutianyu | yes | gallery: Fun |
| `china-greatwall-heroes.jpg` | Great Wall at Mutianyu | yes | gallery: Fun |
| `china-pku-campus.jpg` | Peking University campus | yes | gallery: Fun |
| `china-pku-lake.jpg` | Peking University, Weiming Lake | yes | gallery: Fun |
| `china-pku-pagoda.jpg` | Peking University, Boya Pagoda | yes | gallery: Fun |
| `china-pku-cs.jpg` | Peking University School of Computer Science | yes | gallery: Fun |
| `china-lushan-lake.jpg` | Lake at Lushan | yes | gallery: Fun |
| `china-lushan-waterfall.jpg` | Waterfall at Lushan | yes | gallery: Fun |
| `china-huanglong-waterfall.jpg` | Huanglong Pool waterfall | yes | gallery: Fun |
| `china-lushan-hang.jpg` | Lushan hike | yes | Life; gallery: Fun |
| `china-monkey.jpg` | A monkey on the trail | yes | gallery: Fun |
| `china-whitedeer-academy.jpg` | White Deer Grotto Academy | yes | gallery: Fun |
| `china-whitedeer-pavilion.jpg` | White Deer Grotto Academy | yes | gallery: Fun |
| `china-whitedeer-stele.jpg` | White Deer Grotto Academy | yes | gallery: Fun |
| `china-longgong-gate.jpg` | Longgong Cave entrance | yes | gallery: Fun |
| `china-cave.jpg` | Inside Longgong Cave | yes | gallery: Fun |
| `china-soccer-night.jpg` | Night soccer | yes | Life; gallery: Fun |
| `china-food-buns.jpg` | Pineapple buns | yes | Life; gallery: Fun |
| `china-hanfu-dinner.jpg` | Dinner in hanfu | yes | gallery: Fun |
| `china-houhai-night.jpg` | Houhai lake at night | yes | gallery: Fun |
| `china-tiananmen-night.jpg` | Tiananmen at night | yes | gallery: Fun |
| `china-forbidden-gate.jpg` | Gate of Heavenly Purity | yes | gallery: Fun |
| `china-forbidden-city.jpg` | Forbidden City | yes | gallery: Fun |
| `china-red-wall.jpg` | Beijing | yes | gallery: Fun |
| `china-hangzhou-qianwang.jpg` | Qian Wang Temple | yes | gallery: Fun |
| `china-shanghai-yuyuan.jpg` | Yuyuan Garden | yes | gallery: Fun |
| `china-shanghai-yuyuan-street.jpg` | Yuyuan Garden | yes | gallery: Fun |
| `china-shanghai-aerial.jpg` | Shanghai from above | yes | gallery: Fun |
| `china-shanghai-towers.jpg` | Lujiazui skyscrapers | yes | gallery: Fun |
| `china-shanghai-bund-night.jpg` | The Bund at night | yes | gallery: Fun |
| `taiwan-alishan.jpg` | Alishan forest trail | yes | Life; gallery: Fun |
| `taiwan-jiufen.jpg` | Jiufen lantern alley | yes | gallery: Fun |
| `taiwan-shilin-market.jpg` | Shilin Night Market | yes | gallery: Fun |
| `taiwan-arcade-hoops.jpg` | Arcade basketball | yes | Life; gallery: Fun |
| `taiwan-sky-stairs.jpg` | Stairway to the sky | yes | gallery: Fun |
| `taiwan-rain-statue.jpg` | Rainy day stop | yes | gallery: Fun |
| `taiwan-piano-cafe.jpg` | Piano café | yes | Life; gallery: Fun |
| `taiwan-sun-moon-lake.jpg` | Sun Moon Lake | yes | gallery: Fun |
| `taiwan-alishan-three-gen.jpg` | Three Generations Trees | yes | gallery: Fun |
| `taiwan-alishan-tree.jpg` | Giant cypress | yes | gallery: Fun |
| `taiwan-alishan-pond.jpg` | Sister Ponds | yes | gallery: Fun |
| `taiwan-souffle-pancakes.jpg` | Soufflé pancakes | yes | Life; gallery: Fun |
| `drone-nationals-2025.jpg` | 2025 National Championship | yes | project page header; REC Foundation Aerial Drone page; Awards; gallery: Builds |
| `drone-rec-flying.jpg` | Competing at a REC event | yes | REC Foundation Aerial Drone page; gallery: Builds |
| `drone-rec-team-2025.jpg` | 2025 West Championship team | yes | REC Foundation Aerial Drone page; gallery: Builds |
| `swim-jv-finals.jpg` | JV Finals | yes | Life; gallery: Fun |
| `swim-medals.jpg` | Swim medals | yes | Life; gallery: Fun |
| `swim-meet-esperanza.jpg` | Away meet | yes | Life; gallery: Fun |
| `njrotc-military-ball.jpg` | Military Ball | yes | Leadership; Life; gallery: Fun, Leadership |
| `njrotc-ball-night.jpg` | NJROTC formal night | yes | Leadership; Life; gallery: Fun, Leadership |
| `njrotc-intel-visit.jpg` | Intel visit | yes | Leadership; Life; gallery: Fun, Leadership |
| `njrotc-intel-tour.jpg` | Intel museum | yes | Leadership; Life; gallery: Fun, Leadership |
| `njrotc-memphis.jpg` | Memphis trip | yes | Leadership; Life; gallery: Fun, Leadership |
| `travel-oceanone.jpg` | OceanOne | yes | Life; gallery: Fun |
| `friends-troy-formal-selfie.jpg` | Formal selfie | yes | Life; gallery: Fun |
| `misc-dog-plush.jpg` | Dog with a plush | yes | Life; gallery: Fun |
| `emotif-cleaning-plot.png` | EEG before and after artifact cleaning | **empty** | Emotif closed-loop system page; gallery: Research |
| `neurotendrils-app.png` | NeuroTendrils desktop app | **empty** | NeuroTendrils Suite page; gallery: Builds |
| `swarm-prototype.jpg` | Kresling origami prototype | **empty** | Bioresorbable robotic swarm page; gallery: Research |
| `swarm-sofa.png` | SOFA digital twin simulation | **empty** | Bioresorbable robotic swarm page; gallery: Research |
| `swarm-poster.jpg` | OCSEF 2026 poster | **empty** | Bioresorbable robotic swarm page; gallery: Research |
| `breathing-ground-map.png` | The Breathing Ground map | **empty** | The Breathing Ground page; gallery: Builds |
| `spaceapps-team.jpg` | Space Apps team in Chino Hills | **empty** | The Breathing Ground page; Leadership; gallery: Leadership |
| `drone.jpg` | The competition drone | **empty** | REC Foundation Aerial Drone page; gallery: Builds |
| `tweb-team.jpg` | The TWEB team | **empty** | TWEB student web studio page; Leadership; gallery: Leadership |
| `tweb-wrestling-site.png` | OC High School Wrestling Association archive | **empty** | TWEB student web studio page; Leadership; gallery: Leadership |
| `science-club-tedx.jpg` | TEDx talk in Seattle | **empty** | Leadership; gallery: Leadership |
| `piano-performance.jpg` | At the piano | **empty** | Music; gallery: Music |

All slots also appear in the home page strip and in the gallery's All view. The order in `photoSlots` is the display order; empty slots sit at the end of the list, so move a slot up once its photo is in. Dates under each frame come from the entry the slot belongs to (`entry`), so they never need typing.

To add a photo that has no slot, append to `gallery` in `data.js`:

```js
var gallery = [
  { src: 'assets/photos/robosub-pool-test.jpg', alt: 'The submarine in the test pool', caption: 'Pool test before the semifinal.', project: 'robosub', group: 'builds', date: '2026-06' }
];
```

`project` puts it on that project page's strip; `group` sets its gallery filter: research, builds, leadership, music, art, fun, china or taiwan (plus awards for the Awards page strip and about), or a list such as `['music', 'leadership']`.

Note: while a slot is still empty, the browser console shows a 404 for that filename. That is the check for whether the file exists and is expected; it goes away once the photo is added.

The lightbox opens from any frame: arrow keys or swipe to move, Esc to close.

## Videos

Current clips:

| Video | Poster | Shown on |
|---|---|---|
| `barum-performance.mp4` | `barum-performance-poster.jpg` | Music; Home; Life (inline); gallery: Music, Fun |
| `fun-soccer-night.mp4` | `fun-soccer-night-poster.jpg` | Life (inline); gallery: Fun |
| `fun-soccer-goal.mp4` | `fun-soccer-goal-poster.jpg` | Life (inline); gallery: Fun |
| `cooking-pancake-flip.mp4` | `cooking-pancake-flip-poster.jpg` | Life (inline); gallery: Fun |
| `piano-practice-room.mp4` | `piano-practice-room-poster.jpg` | Music; Life (inline); gallery: Music, Fun |
| `piano-airport.mp4` | `piano-airport-poster.jpg` | Life (inline); gallery: Music, Fun |
| `fun-costume-basketball.mp4` | `fun-costume-basketball-poster.jpg` | Life (inline); gallery: Fun |
| `ocsefhacks-demo.mp4` | `ocsefhacks-demo-poster.jpg` | gallery: Builds |
| `tweb-trailer.mp4` | `tweb-trailer-poster.jpg` | Home; Leadership (TWEB); gallery: Leadership |

`videos` in `assets/data.js` lists clips. Each one appears in the gallery with a play badge, opens in the lightbox with the browser's own controls, and can be placed on any page with `<div data-video="id"></div>` (or on a Leadership entry with `video: 'id'` in the `leadership` list). Videos never autoplay and use `preload="none"`, so nothing downloads until someone presses play.

```js
var videos = [
  { id: 'barum', src: 'assets/video/barum-performance.mp4', poster: 'assets/video/barum-performance-poster.jpg',
    title: 'Barum Music Foundation competition, 2026', caption: 'One line under the player.',
    alt: 'What the video shows', duration: '1:57', group: ['music', 'fun'], entry: 'aw-barum' }
  // add audio: false for clips with no sound (they stay muted)
];
```

Encode clips as H.264 MP4 with "faststart" so they start playing before fully loading, for example `ffmpeg -i in.mov -c:v libx264 -crf 23 -preset slow -vf "scale=-2:960" -c:a aac -b:a 128k -movflags +faststart out.mp4`, and save a poster frame as a JPEG. GitHub Pages serves files up to 100 MB, but keep clips small (the Barum clip is about 4 MB).

## Life outside the lab

`fun.html` is a filterable collage driven by `life` and `lifeCats` in `assets/data.js`. Categories: Sports, Cooking and food, Art, Friends, Dogs and everyday, Music, Travel, NJROTC. The chip filter keeps its state in the URL (`fun.html?c=travel`). Items render in order (the layout flows down columns):

- `{ type: 'text', cat, kicker, title, body, entry or link }`: a written tile.
- `{ type: 'photo', cat, file: 'name.jpg' }`: a photo slot by filename (opens in the lightbox).
- `{ type: 'album', cat, id, title, intro, cover, files: [...], link }`: a photo essay. One cover tile opens every photo in `files`, in order, in the lightbox (the China and Taiwan trips use this; their photos also have the gallery filters `china` and `taiwan`).
- `{ type: 'video', cat, id: 'pancake' }`: a video from `videos`. On the Life page videos play inline: muted on hover (mouse) or tap (touch), with sound after a click on the playing video or the speaker button. They never autoplay on load.

Captions show on hover or focus with a mouse, and always on touch screens.

## Edited photos

`fun-pie-face.jpg` was cropped to remove a social-media handle sticker. The uncropped original is outside the site, at `/home/claude/photos-originals/fun-pie-face.original.jpg`.

## Not published

`.gitignore` keeps `assets/photos/coh-*` out of the repository: City of Hope images that are unpublished lab data pending mentor approval. They stay on disk only. Do not upload the folder by drag and drop to GitHub, since that bypasses `.gitignore`; push with git instead.

## Run locally

```
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Publish on GitHub Pages

Push this folder to a repository, then in Settings, Pages, choose "Deploy from a branch", pick `main` and `/ (root)`. The `.nojekyll` file is already included.

## Keyboard

- `/` or `Ctrl K` (`Cmd K` on Mac) opens search across every entry, project, person and page.
- `?` shows every shortcut; `T` switches theme; `G` then `H`, `R`, `P`, `E`, `A`, `M`, `G` or `L` jumps to a page.
- All controls are reachable with Tab; `Esc` closes the search, hover cards and the photo viewer.
- Carousels: focus the row (Tab) and use the arrow keys, Home and End; or use the arrow buttons; or swipe.
