<a href="https://yhmx6.github.io/YHMX/">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="docs/images/cover.webp">
    <img width="100%" alt="YHMX. A train crosses white models of a coastal viaduct, a desert array and a snowbound observatory." src="docs/images/route.webp">
  </picture>
</a>

# YHMX · Field Terminal

**[Launch the portfolio](https://yhmx6.github.io/YHMX/)** · **[Art Library](https://yhmx6.github.io/YHMX/art-library/)** · [Gallery](docs/gallery.md) · [Offline HTML](https://github.com/Yhmx6/YHMX/releases/latest/download/YHMX-public.html) · [Static site ZIP](https://github.com/Yhmx6/YHMX/releases/latest/download/YHMX-site.zip) · [简体中文](README.md)

Three fictional stops share a railway. Pick the coastal viaduct on the model, open the camera, and find the same bridge above the bay. Set a phase on the mechanical orrery to see it printed on a moon poster. The Chinese-language site runs on native JavaScript, Three.js, WebGL and Canvas.

**[MIT code, commercial use allowed](LICENSE) · [CC BY-NC 4.0 artwork and documentation prose, noncommercial use only](#licensing)**

## Art Library

[Browse online](https://yhmx6.github.io/YHMX/art-library/) · [Design archive](https://yhmx6.github.io/YHMX/art-library/#archive) · [Contents and usage](art-library/README.md#english) · [Download the packs](https://github.com/Yhmx6/YHMX/releases/tag/art-v1.0.0)

<a href="https://yhmx6.github.io/YHMX/art-library/"><img width="100%" src="docs/images/art-library/home.webp" alt="The YHMX Art Library with filters for terrain, images, prints and interface elements"></a>

Browse **335 asset entries and 447 design studies** online or offline. Compare versions, explore layered terrain, edit a print or export a selection with its sources and attribution notes.

- **YHMX-Art-Library.zip** (about 939 MiB) includes the viewer and design archive. Extract the entire folder and open the root `index.html`. No server or Node.js installation is needed.
- **YHMX-Art-Kit.zip** (about 134 MiB) contains 201 current entries and 51 reusable variants, organized by category.

The two packs are published separately under `art-v1.0.0`. The portfolio and its own offline edition are unchanged.

## Along the Line

<a href="docs/images/stills/nine.webp"><img width="100%" src="docs/images/stills/nine.webp" alt="Nine frames from Along the Line, featuring the three stations, rover, typewriter, orrery, dial and two prints"></a>

The nine images from the closing shot of *Along the Line*, arranged as a square contact sheet. Select the image to enlarge it, or browse the [three stations](docs/gallery.md#三站对照), [mechanical studies](docs/gallery.md#机械拆解) and [film stills](docs/gallery.md#片头与片尾).

## Explore

<a href="https://yhmx6.github.io/YHMX/#home/map"><img width="49%" src="docs/images/map.webp" alt="The terrain and the route"></a>
<a href="https://yhmx6.github.io/YHMX/#projects/rover"><img width="49%" src="docs/images/parts.webp" alt="An exploded lunar rover"></a>

- [Railway atlas](https://yhmx6.github.io/YHMX/#home/map) · Select a station, then press `C` to separate the terrain layers. Press `G` to return to the map.
- [Five mechanical studies](https://yhmx6.github.io/YHMX/#projects/rover) · Rotate a model, open the assembly and inspect individual parts.

<a href="https://yhmx6.github.io/YHMX/#ideas/ridge"><img width="49%" src="docs/images/ridge.webp" alt="Ridge poster in orange and black"></a>
<a href="https://yhmx6.github.io/YHMX/#gallery/coast"><img width="49%" src="docs/images/plate.webp" alt="The coastal viaduct in the camera"></a>

- [Eight kinetic prints](https://yhmx6.github.io/YHMX/#ideas/ridge) · Separate the inks, adjust the print and save a PNG.
- [Camera](https://yhmx6.github.io/YHMX/#gallery/coast) · Press `V` to separate the layers, `B` for the original coastal artwork or `S` to take a picture.

<a href="docs/images/stills/cutaway.webp"><img width="49%" src="docs/images/stills/cutaway.webp" alt="A yellow section cut beneath the antenna array and its elevation profile"></a> <a href="docs/images/stills/plates.webp"><img width="49%" src="docs/images/stills/plates.webp" alt="Four photographic layers separated in perspective"></a>

Press `V` on the home screen to cut a section through the terrain. In the camera, the same key separates the scene into four layers.

<a href="docs/images/stills/dial-night.webp"><img width="49%" src="docs/images/stills/dial-night.webp" alt="Night dial with the prints section selected"></a> <a href="docs/images/stills/dial-day.webp"><img width="49%" src="docs/images/stills/dial-day.webp" alt="Day dial with the same terrain registration"></a>

<a href="docs/images/stills/snow-badge.webp"><img width="32%" src="docs/images/stills/snow-badge.webp" alt="A yellow pass pulled to the right at the observatory"></a> <a href="docs/images/stills/coast-badge.webp"><img width="32%" src="docs/images/stills/coast-badge.webp" alt="Coastline pass with a blue dial and outlined lettering"></a> <a href="docs/images/stills/array-badge.webp"><img width="32%" src="docs/images/stills/array-badge.webp" alt="Array pass in orange and chalk white"></a>

Use `T` for the light/dark dial, `J` for the journal and `?` for the controls. The mouse wheel moves between sections. Use the arrow keys or swipe to change the item in view.

## Eight kinetic prints

<a href="docs/images/stills/prints.webp"><img width="100%" src="docs/images/stills/prints.webp" alt="All eight prints, from Atlas to Dawn"></a>

[Open the individual prints](docs/gallery.md#八张海报) · [Ridge detail](docs/images/stills/ridge-detail.webp) · [Dawn colour separation](docs/images/stills/separation.webp)

## Run a local copy

Use Node.js 22.14 or later with npm.

```sh
git clone https://github.com/Yhmx6/YHMX.git
cd YHMX
npm ci
npm start
```

Open [127.0.0.1:4173](http://127.0.0.1:4173/). Edit [site.config.json](site.config.json) and restart to rebuild. Choose 3–5 uppercase letters for `name` to generate your own initials and symbol. Update `tagline`, `subtitle`, `bio`, interests, descriptions and the five project entries. Each project can have a public HTTPS link. All configuration is public.

Use `npm run photo -- coast path/to/photo.jpg` to replace a sample in your own copy. This writes three tracked WebP files. The tool also accepts `snow` and `array`, with an optional aligned background as a second file. Keep original photos outside the repository. Only publish material you have permission to share.

| Command | Result |
| --- | --- |
| `npm run pages` | Builds only the static visitor site in `public/` |
| `npm run test:pages` | Verifies files, links, permissions notices and the empty journal |
| `npm run test:published` | Checks a local subdirectory deployment in Chrome |
| `npm run release` | Creates an offline author page, a visitor page and a visitor ZIP in `release/` |
| `npm test` | Runs the full default-content suite using Chrome |

To deploy a fork, enable Actions and select **Settings → Pages → Source → GitHub Actions**. Run **Publish visitor site** on `main`. Future pushes to `main` deploy the contents of `public/` only. Change the demo links in both READMEs to point at your own site.

The author journal lives in the local browser's IndexedDB. There is no cloud sync or login. Export a backup before clearing storage or changing origins. Never commit backups, which are plain text. The visitor build has an empty journal and no editor. Selecting entries in the local app creates a separate HTML download and does not update Pages.

## Licensing

- **Code · [MIT](LICENSE)**. The original software, shaders, procedural geometry, tools, tests and code examples may be used commercially, modified and redistributed. Retain the copyright and permission notices in all copies or substantial portions of the software.
- **Artwork and editorial content · [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/)**. This covers the original scene artwork, model renders, posters, screenshots, film stills and documentation prose to the extent YHMX holds the rights. For noncommercial sharing or adaptations, credit [YHMX](https://github.com/Yhmx6/YHMX), link to the license and indicate changes. The fictional landscapes include AI-assisted imagery.
- **Identity and third-party works**. Use your own branding. Three.js, fflate and the fonts retain their own terms. See [NOTICE.txt](NOTICE.txt).

You can use the renderer, navigation and interactions in a commercial project. Replace the bundled CC BY-NC materials and text with content cleared for commercial use, or obtain separate permission for those materials.

[Design notes](docs/field-guide.md) · [Customization guide](docs/customize.md) · [Contributing](CONTRIBUTING.md) · [中文](README.md)

---

<a href="docs/images/stills/last-frame.webp"><img width="100%" src="docs/images/stills/last-frame.webp" alt="Final frame of Along the Line, with nine prints around the YHMX wordmark and the original music credit"></a>
