# Credits

Third-party work used by the home page (`../index.html`).

## Page template (MIT)

Linea, a free app landing page template by 8B: https://github.com/8bsite/app-landing-page-template
License text: `LICENSE-template.txt`. The page keeps the template's header comment and the "Design: 8B" footer link.

## Photos (Mixkit Stock Video Free License)

Stills taken from the stock clips already used in the Bitrate Pro short videos. Each clip's page and the date its
license was checked are in `marketing-ops/video/media.json`.

| File | Clip in `media.json` | Used in |
|---|---|---|
| `hero.jpg` | `filmmaker-on-set` | first screen, `og.jpg` |
| `wedding.jpg` | `wedding-couple-seated` | example shoots |
| `gala.jpg` | `event-table-glasses` | example shoots |
| `slowmo.jpg` | `runner-ground-level` | example shoots |
| `creator.jpg` | `creator-camera-mic` | example shoots |
| `drone.jpg` | `drone-in-sky` | example shoots |
| `setup.jpg` | `interview-setup` | Free and Pro |
| `cta.jpg` | `camera-lens-closeup` | closing call to action |

## Font (SIL Open Font License 1.1)

Host Grotesk, served from this folder: https://fonts.google.com/specimen/Host+Grotesk

## Numbers on the page

Every storage figure was computed with the app's own code (`lib/core/models/codecs.dart`,
`lib/core/utils/storage_math.dart`). All examples use free codecs (H.264, H.265) and durations of two hours or
less, so they can be reproduced in version 1.0.3.
