# MyUi-A

[![Browser tests](https://github.com/zhangshijun444/myui-a/actions/workflows/browser.yml/badge.svg?branch=main)](https://github.com/zhangshijun444/myui-a/actions/workflows/browser.yml)

[中文](README.md) · [Releases](https://github.com/zhangshijun444/myui-a/releases/latest) · [MIT](LICENSE)

A Codex skill for responsive product pages and focused UI changes. Keep your framework, content and business logic. Use the charcoal background, soft radial gradients and masked grid on a single section or build a full landing page.

**v1.1.0 · December 26, 2026** · [Download Theme Studio](https://github.com/zhangshijun444/myui-a/releases/latest/download/studio.html) · [Get the skill](https://github.com/zhangshijun444/myui-a/releases/latest/download/myui-a.zip)

Open `studio.html` and select **English**. Press `/`, search for `lumen` and choose **Error** → **Retry**. Your filter survives. Try a different button color and a narrow preview, then export dark and light variables together. The demo also works without Codex.

[![Theme Studio showing a live build list, a contrast readout, theme controls and a scoped CSS export.](assets/studio-preview.png)](https://github.com/zhangshijun444/myui-a/releases/latest/download/studio.html)

## Try it offline

- In **Theme Studio**, adjust the color and radius of each theme separately. The contrast readout covers the button label against its solid fill. Save a JSON preset to edit later. Import the downloaded CSS, add `class="mua-console"` to your container and set `data-theme="light"` on that same element for light mode. Map `--mua-brand` and `--mua-on-brand` to your button background and text. [Integration example](references/theme-studio.md)
- Download [lab.html](https://github.com/zhangshijun444/myui-a/releases/latest/download/lab.html), open it locally and select **English**. Adjust the glow, grid and spacing. Choose Glacier and turn off waves for the original texture. Copy or download standalone CSS for the current theme. Apply `.mua-surface` to a dedicated background layer or a section with both pseudo-elements available. Typography and layout stay yours.
- [Download the source ZIP](https://github.com/zhangshijun444/myui-a/archive/refs/heads/main.zip), extract it and open `assets/starter.html` alongside `myui-a.css` and `starter.js`. Try the language menu, switch themes, focus a protocol tab, press → and copy the sample request. Manual interaction pauses rotation.

All three demos run locally without a build, key, external fonts or API calls. Builds, network states and metrics are simulated locally. [Background Lab preview](assets/lab-preview.png)

## Install the skill

Extract [myui-a.zip](https://github.com/zhangshijun444/myui-a/releases/latest/download/myui-a.zip) into `$HOME/.agents/skills/`. Check that the resulting path is `$HOME/.agents/skills/myui-a/SKILL.md`. For project-only use, place the folder in the repository's `.agents/skills/` directory. See [Codex skill discovery](https://developers.openai.com/codex/skills/).

Alternatively, install with Git and use `git pull --ff-only` from that checkout for future updates. Keep a single installation and back up local edits before replacing an older copy.

```sh
git clone https://github.com/zhangshijun444/myui-a.git "$HOME/.agents/skills/myui-a"
```

If the skill is missing, restart Codex. The skill instructions are in Chinese. You can prompt in English.

```text
Use $myui-a on the search panel only. Keep the copy, theme switcher and existing handlers.
Check empty results, retry and long IDs at 390px and 1280px.
```

## Development

[Browser tests](tests/README.md) exercise the layout, keyboard controls, theme switching, retry, JSON round trips, clipboard fallback and standalone CSS export. [Report an issue](https://github.com/zhangshijun444/myui-a/issues) with viewport size, browser and reproduction steps.

This independent implementation draws on observations of the public [7maooAPI homepage](https://api.7maoo.com/) from October 18, 2026. The preview shows this project's own tool. No third-party screenshots or site scripts are included. See [NOTICE](NOTICE.md) and [LICENSE](LICENSE).
