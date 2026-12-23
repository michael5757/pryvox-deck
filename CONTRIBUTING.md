# Contributing to Pryvox Deck

## Report a display issue

Include the panel model, resolution, USB vendor and product IDs, COM port and Windows version. Leave out the serial number. Describe what you expected and what appeared on the screen. If the image breaks up only when a number changes, a photo before and after that change helps.

## Work on a theme

Start in [themes.js](Editor/ui/themes.js). Each template returns up to 64 editable layers. Positions are measured in pixels from the top left of the 480 × 320 screen. Keep an eye on values that grow from one digit to three. A ring can look centered at 9% and clip the last digit at 100%.

[art.js](Editor/ui/art.js) draws the backgrounds. [lettering.js](Editor/ui/lettering.js) defines the glyphs. Studio packs the rendered layers into RGB565 for the monitor. Edit the source files and regenerate the previews instead of painting over a screenshot.

## Run the tests

Run `cargo test --release --locked` for the tests that need no fixtures. To check all seven themes against the Rust renderer, install Node.js and Chrome or Chromium. Adjust the browser path below to match your installation.

```powershell
npm install --no-save --package-lock=false playwright-core@1.66.1
$env:CHROME_PATH = 'C:\Program Files\Google\Chrome\Application\chrome.exe'
node tools/render.cjs --fixtures
cargo test --release --locked -- --include-ignored
```

The renderer rewrites `assets/orbit.pd` and the gallery images. Review those changes before committing. The local fixtures in `work/tests` stay out of Git.

If you change the Windows icon, rebuild both resources from a Visual Studio developer prompt.

```cmd
rc /fo assets\app.res icon.rc
rc /fo assets\studio.res studio.rc
```

## Send a pull request

Explain what changed, how you tested it and whether you used a physical display. For a new theme, include the editable source and a preview with sample data. Leave personal profiles, vendor files and private screenshots out of the patch.

Contribute your own work under GPL-3.0-or-later. For third-party material, include its source, license and any required notices. Update [the dependency list](THIRD_PARTY.md) when changing either lockfile.
