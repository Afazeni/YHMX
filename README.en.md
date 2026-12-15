<a href="https://yhmx6.github.io/YHMX/">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="docs/images/cover.webp">
    <img width="100%" alt="YHMX. A train crosses white models of a coastal viaduct, a desert array and a snowbound observatory." src="docs/images/route.webp">
  </picture>
</a>

# YHMX · Field Terminal

**[Launch the portfolio](https://yhmx6.github.io/YHMX/)** · [Offline HTML](https://github.com/Yhmx6/YHMX/releases/latest/download/YHMX-public.html) · [Static site ZIP](https://github.com/Yhmx6/YHMX/releases/latest/download/YHMX-site.zip) · [简体中文](README.md)

Three fictional stops share a railway. Pick the coastal viaduct on the model, open the camera, and find the same bridge above the bay. Set a phase on the mechanical orrery to see it printed on a moon poster. The Chinese-language site runs on native JavaScript, Three.js, WebGL and Canvas.

**Source available for noncommercial use.** The project does not grant permission for commercial products, paid website commissions or template sales. See [licensing](#licensing) before using the code or artwork.

## Explore

<a href="https://yhmx6.github.io/YHMX/#home/map"><img width="49%" src="docs/images/map.webp" alt="The terrain and the route"></a>
<a href="https://yhmx6.github.io/YHMX/#projects/rover"><img width="49%" src="docs/images/parts.webp" alt="An exploded lunar rover"></a>

- [Railway atlas](https://yhmx6.github.io/YHMX/#home/map) · Select a station, then press `C` to separate the terrain layers. Press `G` to return to the map.
- [Five mechanical studies](https://yhmx6.github.io/YHMX/#projects/rover) · Rotate a model, open the assembly and inspect individual parts.

<a href="https://yhmx6.github.io/YHMX/#ideas/ridge"><img width="49%" src="docs/images/ridge.webp" alt="Ridge poster in orange and black"></a>
<a href="https://yhmx6.github.io/YHMX/#gallery/coast"><img width="49%" src="docs/images/plate.webp" alt="The coastal viaduct in the camera"></a>

- [Eight kinetic prints](https://yhmx6.github.io/YHMX/#ideas/ridge) · Separate the inks, adjust the print and save a PNG.
- [Camera](https://yhmx6.github.io/YHMX/#gallery/coast) · Press `V` to separate the layers, `B` for the original coastal artwork or `S` to take a picture.

Use `T` for the light/dark dial, `J` for the journal and `?` for the controls. The mouse wheel moves between sections. Use the arrow keys or swipe to change the item in view.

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

The original software uses [PolyForm Noncommercial 1.0.0](LICENSE). Include the license or its URL and retain the Required Notice in [NOTICE.txt](NOTICE.txt) when sharing copies. The license text defines permitted purposes, including specific personal and organizational uses. Its noncommercial restriction falls outside the [Open Source Definition](https://opensource.org/osd).

Original artwork and documentation are available under [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/) to the extent YHMX holds the rights. Credit [YHMX](https://github.com/Yhmx6/YHMX), include the license link and indicate changes. The fictional landscapes use AI-assisted imagery. Use your own identity for your portfolio. Third-party notices remain in effect. Obtain separate authorization from the relevant rights holders for commercial use.

[Design notes](docs/field-guide.md) · [Customization guide](docs/customize.md) · [Contributing](CONTRIBUTING.md) · [中文](README.md)
