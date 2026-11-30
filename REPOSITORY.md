# Repository Layout & Storage Conventions

This repository is a GitHub Pages site built with the
[academic-homepage](https://github.com/luost26/academic-homepage) Jekyll template.

## Content collections

| Path | Purpose | File naming |
| --- | --- | --- |
| `_publications/<year>/` | One Markdown file per publication. `date` drives year grouping and sort order. | `<year>-<short-slug>.md` (e.g. `2026-tacinf.md`) |
| `_news/` | News / highlight entries shown on the homepage. | `<yyyy-mm-dd>-<slug>.md` |
| `_showcase/research/` | Research project cards. | `<project-slug>.md` |
| `_showcase/competitions/` | Competition award cards. | `<competition-slug>.md` |
| `_data/` | Site-wide configuration (`profile.yml`, `display.yml`, `navigation.yml`, `authors.yml`). | — |

Front-matter conventions used across publications:

- `title`, `date`, `pub`, `pub_date`, `authors`, `abstract` — required.
- `selected: true` — pins the paper to the homepage "Selected Publications" card.
- `cover` — image shown on the publications page; keep it a real, referenced asset.
- `cover_video` — MP4 shown in place of `cover`. Takes priority over `cover`.
- `cover_video_poster` — still frame shown before playback. Should be 3:2 to match
  the cover frame exactly, otherwise the browser crops it.
- `project_link` — link to the paper's own project page.
- `links` — map of labelled links (Paper / PDF / DOI / Code).
- `badges` — optional list of `{text, style}` chips.

## Asset storage

All binary assets live under `assets/`. Never place them in the repository root or in
a collection folder — Jekyll would try to process them.

```
assets/
├── css/                 # site stylesheets
├── js/                  # site scripts
├── videos/              # publication cover videos (MP4, H.264)
├── docs/                # downloadable documents
│   ├── cv/              # curriculum vitae (single canonical file)
│   │   └── TIANYI_BI_CV_Robotics.pdf
│   └── certificates/    # award certificates, grouped by competition
│       ├── cumcm/
│       └── robocon/
└── images/
    ├── badges/          # institution / company logos
    ├── photos/          # portrait and personal photos
    ├── projects/        # project figures
    │   └── opt/         # WebP-optimised duplicates + video poster frames
    ├── self_intro/      # self-introduction carousel images
    ├── covers/          # page cover images
    ├── etc/             # misc decorative assets (preview, mascots)
    └── empty_300x200.png  # lazy-load placeholder
```

### Naming rules

- **All asset filenames are ASCII.** No Chinese characters, no spaces. Chinese-named
  files break URL encoding on GitHub Pages and are invisible to command-line tooling.
- Use `UPPER_SNAKE_CASE` for documents (CV, certificates) and `lower_snake_case`
  for images.
- Documents carry a leading year: `2025_ABU_Robocon_Shooting_2nd_Prize.pdf`.
- Include the competition or award level in the name, e.g. `..._2nd_Prize.pdf`.

### Optimised images

Figures under `assets/images/projects/` are the originals. WebP variants live in
`assets/images/projects/opt/` and are the ones referenced by `_showcase/` cards.
When adding a new project figure, add the original to `projects/` and the WebP
variant to `projects/opt/`, then reference the `opt/` path.

### Publication cover videos

Short demonstration clips can be used as publication covers via the `cover_video`
front-matter key. Store them under `assets/videos/` and add a poster frame under
`assets/images/projects/opt/`.

Encode for the web before committing:

```bash
ffmpeg -i raw.mp4 \
  -vf "scale=960:-2" \
  -c:v libx264 -crf 30 -preset slow -an \
  -movflags +faststart -pix_fmt yuv420p \
  assets/videos/<name>.mp4
```

- `yuv420p` + `+faststart` are required: without the first Safari and Firefox will
  refuse to play the clip, without the second the browser must download the whole
  file before it will start.
- Scale to 960 px wide and strip the audio track. The clip plays muted on the
  publications page, so an audio track is pure dead weight — dropping it cut one
  clip from 5.6 MB to 759 KB.
- Extract a poster with `ffmpeg -ss <seconds> -i <video> -frames:v 1`, then crop it
  to 3:2 so it matches the cover frame without letterboxing.
- The video element uses `preload="none"`, so a poster is required — otherwise the
  box is empty until the visitor clicks.

### Housekeeping rules

1. **Do not commit PPT/PPTX/DOCX export leftovers.** Unpacking a slide deck
   produces `image*.png` / `media*.mp4` files that are often tens of megabytes
   and are almost never referenced by the site. Extract only the images you
   actually use, rename them meaningfully, and discard the rest.
2. **Delete unreferenced assets.** Before committing, check that every new file
   is reachable from a page. Unreferenced media is dead weight in Git history.
3. **Do not commit raw or unoptimised video.** Only re-encoded web-ready MP4s
   belonging to a publication cover belong in `assets/videos/`. Source footage
   stays on the project page or a video host.
4. **Keep the CV to one canonical file** at `assets/docs/cv/TIANYI_BI_CV_Robotics.pdf`.
   The download link lives in `_data/profile.yml` under `cv_link`; update that
   key whenever the file is renamed.

## Local preview

```bash
bundle install
bundle exec jekyll serve
```
