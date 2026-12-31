# mabu-works web

[日本語](README.md) | [English](README.en.md)

## Overview

A monorepo containing 25 mabu-works web services. Each app lives in `apps/<name>` and is
deployed individually as its own Vercel project with that Root Directory.

The personal site `mabu` and the Mabu Saba official site `mabusaba` are kept in separate
repositories and are not included here.

## Apps

| App                                   | Description                                                                                                                  | URL                                                  |
| ------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| [amidaya](apps/amidaya/README.md)     | Amidakuji (ghost leg) maker: enter participants and results to auto-generate a ladder and share the result as an image       | [amidaya.vercel.app](https://amidaya.vercel.app)     |
| [bosai](apps/bosai/README.md)         | Disaster information site for earthquakes, tsunamis, and weather (ATLAS integration)                                         | [bosai.vercel.app](https://bosai.vercel.app)         |
| [chibigame](apps/chibigame/README.md) | Mini-game collection: reflexes, spot-the-different-color, number memory                                                      | [chibigame.vercel.app](https://chibigame.vercel.app) |
| [densha](apps/densha/README.md)       | Train and Shinkansen service status site listing 8 regions nationwide plus Shinkansen lines                                  | [densha.vercel.app](https://densha.vercel.app)       |
| [dokukaki](apps/dokukaki/README.md)   | Document annotation tool for drawing and writing on PDFs and images                                                          | [dokukaki.vercel.app](https://dokukaki.vercel.app)   |
| [iropare](apps/iropare/README.md)     | Color palette tool to extract colors from images and build color schemes                                                     | [iropare.vercel.app](https://iropare.vercel.app)     |
| [kakupro](apps/kakupro/README.md)     | Fictional profile generator: turns a randomly generated profile into a card image                                            | [kakupro.vercel.app](https://kakupro.vercel.app)     |
| [kujiya](apps/kujiya/README.md)       | Lottery tool that draws multiple winners at once from a participant list                                                     | [kujiya.vercel.app](https://kujiya.vercel.app)       |
| [miaq](apps/miaq/README.md)           | Make It a Quote web maker: a quote image generator                                                                           | [miaq.vercel.app](https://miaq.vercel.app)           |
| [mikuji](apps/mikuji/README.md)       | Omikuji fortune slips: daily fortune, lucky item, and visit streak records                                                   | [mikuji.vercel.app](https://mikuji.vercel.app)       |
| [mozaya](apps/mozaya/README.md)       | Image tool to hide parts you do not want to show with mosaic or blur before posting                                          | [mozaya.vercel.app](https://mozaya.vercel.app)       |
| [nazoya](apps/nazoya/README.md)       | Puzzle and cipher maker: encryption tools and question card creation                                                         | [nazoya.vercel.app](https://nazoya.vercel.app)       |
| [nisetsui](apps/nisetsui/README.md)   | Fake Tweet web maker: create X-style post card images in the browser                                                         | [nisetsui.vercel.app](https://nisetsui.vercel.app)   |
| [otoya](apps/otoya/README.md)         | Ambient sound mixer: synthesize and layer rain, waves, wind, a campfire, trains, and night insects in the browser            | [otoya.vercel.app](https://otoya.vercel.app)         |
| [pasuya](apps/pasuya/README.md)       | Generates hard-to-guess passwords entirely on your device                                                                    | [pasuya.vercel.app](https://pasuya.vercel.app)       |
| [qruya](apps/qruya/README.md)         | Creates and saves QR codes from URLs and text                                                                                | [qruya.vercel.app](https://qruya.vercel.app)         |
| [rimoya](apps/rimoya/README.md)       | Screen sharing and remote control "Rimoya": share a PC screen in the browser and operate it remotely with mouse and keyboard | [rimoya.vercel.app](https://rimoya.vercel.app)       |
| [ruletto](apps/ruletto/README.md)     | General-purpose roulette maker: enter items and spin, with shareable setting URLs                                            | [ruletto.vercel.app](https://ruletto.vercel.app)     |
| [sabasute](apps/sabasute/README.md)   | Server status: operating status of the Mabu Saba bots                                                                        | [sabasute.vercel.app](https://sabasute.vercel.app)   |
| [sekiya](apps/sekiya/README.md)       | Seat-shuffling tool that randomly assigns names to a seating chart                                                           | [sekiya.vercel.app](https://sekiya.vercel.app)       |
| [shindanya](apps/shindanya/README.md) | Diagnosis maker: name-based diagnoses with shareable result card images                                                      | [shindanya.vercel.app](https://shindanya.vercel.app) |
| [shuchuya](apps/shuchuya/README.md)   | Focus timer: Pomodoro timer with focus-time records                                                                          | [shuchuya.vercel.app](https://shuchuya.vercel.app)   |
| [taipingu](apps/taipingu/README.md)   | Japanese typing game measuring romaji input speed and accuracy                                                               | [taipingu.vercel.app](https://taipingu.vercel.app)   |
| [wadaiya](apps/wadaiya/README.md)     | Topic gacha: 109 conversation topics                                                                                         | [wadaiya.vercel.app](https://wadaiya.vercel.app)     |
| [wakeya](apps/wakeya/README.md)       | Automatically splits a participant list into groups                                                                          | [wakeya.vercel.app](https://wakeya.vercel.app)       |

## Development

Node.js 22 to 26 is required; the repository pins 24 in `.node-version`. Building the Windows
versions also requires the .NET 10 SDK.

```sh
npm run check
npm test
npm run test:app -- amidaya
npm run check:app -- amidaya
```

To work on a single app, you can also run commands in its directory.

```sh
cd apps/amidaya
npm run dev
npm test
npm run check
```

Test dependencies for `bosai` are installed automatically from its lockfile when its tests run.

To add a new app, generate its scaffold and registry entries with:

```sh
npm run new:app -- <name> --title "<display name>" --description "<Japanese description>" --description-en "<English description>"
npm run check:app -- <name>
npm run test:app -- <name>
```

This creates the minimal app under `apps/<name>` and registers it in `apps.json` and both
README app lists. The full `npm run check` also verifies that `apps.json`, both README lists,
and the actual `apps/` directories agree. Before deploying, create the Vercel project and add
its project ID to `vercel-projects.json`; until then the full check reports that missing
registration. The scaffold-generator idea follows
[IT-Tools](https://github.com/CorentinTh/it-tools); no text, code, or assets were copied.

## Layout

- `apps.json` — the source of truth for app names, descriptions, and public URLs
- `apps/<name>` — each web service, including its README, DESIGN, CHANGELOG, tests, and Windows version
- `scripts/` — static checks (including links, test presence, secret patterns, and registry consistency), new-app scaffolding, running all app tests, Vercel build-skip decisions, and local serving
- `docs/deployment.en.md` — Vercel project settings and verification steps (Japanese: `docs/deployment.md`)
- `docs/third-party.en.md` — bundled libraries (Japanese: `docs/third-party.md`)

## Deployment

Each Vercel project is Git-linked to this repository with its Root Directory set to
`apps/<name>`. Domains, environment variables, and the Production Branch are maintained on the
project side. See [docs/deployment.md](docs/deployment.en.md) for details.

## License

MIT License. See [LICENSE](LICENSE) for details.

## Related documents

- [Contributing](CONTRIBUTING.en.md)
- [Security policy](SECURITY.en.md)
- [Deployment guide](docs/deployment.en.md)
- [Bundled libraries](docs/third-party.en.md)
