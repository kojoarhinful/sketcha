# Sketcha

Draw on any webpage with [tldraw](https://tldraw.dev). A Manifest V3 browser
extension for Chromium-based browsers (Chrome, Edge, Brave, ...).

## Demo

![Sketcha drawing over a study page](asset/screenshot.png)

## Getting started

Requires Node 20.19+ (or 22.12+).

```sh
pnpm install
pnpm build:dev
```

Load the extension:

1. Open `chrome://extensions`
2. Enable **Developer mode**
3. Click **Load unpacked** and select the `extension/` folder

On any page, click the Sketcha toolbar icon to start drawing, or press
`Ctrl+Shift+E` (`Cmd+Shift+E` on macOS). Click the icon again (or press the
shortcut again) to go back to the page.

The toolbar icon is blue when the overlay is off and turns orange while it is
active on the current tab. Change the shortcut at
`chrome://extensions/shortcuts`.

## Interact mode

Click **Interact** to use the page while your drawings stay visible. To open a
link without losing your drawing, open it in a new tab: middle-click it,
`Ctrl+Click` (`Cmd+Click` on macOS), or drag it to the tab bar.

## Builds and the tldraw license

> [!IMPORTANT]
> tldraw requires a license key for production use. Set
> `VITE_TLDRAW_LICENSE_KEY` in `.env` before running `pnpm build`.

`pnpm build:dev` sets `NODE_ENV=development`, which lets tldraw run without a
license key. `pnpm build` makes a production build.

## Features to come

- Export and share
- Saved drawings per page
- Presenter mode
- Collaboration
