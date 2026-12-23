<p align="center"><img src="assets/mark.svg" width="72" alt=""></p>
<h1 align="center">Pryvox Deck</h1>
<p align="center">A Windows system monitor for 3.5-inch TURZX USB displays<br>Support for other screen sizes is in development.</p>

<p align="center"><img src="previews/orbit.png" width="480" alt="Orbit showing CPU, GPU, memory, disk and network activity"></p>

Pryvox Deck puts your PC's temperature, clock speed and memory use on a small screen next to your keyboard. The Rust monitor runs in the Windows notification area. Once a second it checks the sensors and sends the parts of the image that changed.

Use Pryvox Deck Studio to move a gauge, change its colors or build a layout from scratch. Close Studio when you're done. The monitor keeps the display running without the editor or its web view.

## Download v1.1.0

[Windows x64 ZIP](https://github.com/michael5757/pryvox-deck/releases/download/v1.1.0/PryvoxDeck-v1.1.0-windows-x64.zip) · [Changes and upgrade instructions](CHANGELOG.md)

Extract the ZIP to a writable folder and open `PryvoxDeckStudio.exe`. Studio needs the Microsoft Edge WebView2 Runtime. The monitor can run on its own.

## Will it work with my display?

This version targets the 3.5-inch TURZX display. We've tested the 480 × 320 revision A panel on Windows x64. The monitor detects the COM port Windows assigns to `USB35INCHIPSV2`. If the panel stops updating after sleep, right-click the tray icon and choose **Restart USB display**.

CPU and GPU readings come from MSI Afterburner's shared memory. Keep Afterburner running if you want those readings. A dash means a value is unavailable. Vector cycles through drives C, D and F. Check the [sensor code](src/sensors.rs) and [theme settings](Editor/ui/themes.js) to adapt the network and gauge settings to your hardware.

## Build and run

Install stable Rust for Windows MSVC, the Visual Studio C++ build tools and the Windows SDK. Studio also needs the Microsoft Edge WebView2 Runtime.

From PowerShell in the repository root, run

```powershell
.\tools\build.cmd
```

Keep both executables together in a writable folder. To try the renderer without connecting a display, run `.\dist\PryvoxDeck.exe --preview` and open `dist\Vista.bmp`.

1. Close any other program using the display, including copies running in the notification area.
2. Open `dist\PryvoxDeckStudio.exe`. Studio starts the monitor.
3. Pick a layout under **Themes**. Drag a gauge into place and press **Ctrl+S** to save your work.

Double-click the blue P in the notification area to reopen Studio. In **Settings** you can adjust brightness, rotate the image 180 degrees or start the monitor when you sign in. Studio supports English, Spanish, French, Arabic, Hindi and Simplified Chinese.

## Themes

Orbit is shown above. The other six layouts use the same sample readings so you can compare them at a glance.

| Horizon | Vector |
| --- | --- |
| ![Horizon](previews/dawn.png) | ![Vector](previews/pit.png) |
| **Sonar** | **Paper** |
| ![Sonar](previews/echo.png) | ![Paper](previews/print.png) |
| **Nebula** | **Ion** |
| ![Nebula](previews/city.png) | ![Ion](previews/ion.png) |

## Resource use in the original build

In the original benchmark with Studio closed, Pryvox Deck used about **108 MiB less RAM** than TURZX UsbMonitor on the same PC.

![Pryvox Deck used 16.20 MiB of RAM and 0.0085% CPU. TURZX UsbMonitor used 124.56 MiB and 0.405% CPU.](docs/resource-use.svg)

Each chart uses its own scale. Pryvox Deck used about 98% less CPU in this comparison. Both programs averaged under 0.5% of total CPU capacity, a difference of 0.396 percentage points. The runs used different layouts and lasted 61 seconds for Pryvox Deck and about 28 seconds for TURZX. We couldn't compare GPU use reliably.

[How we measured resource use](docs/performance.md) · [Download the Pryvox Deck samples](docs/data/PryvoxDeck.csv)

## Contributing

If you have a different display, a hardware report would help us work out which device checks can be relaxed. The [contributor guide](CONTRIBUTING.md) covers hardware reports, theme development and tests.

## License and credits

Pryvox Deck is an independent project. It has no affiliation with TURZX or MSI. The USB implementation draws on Matthieu Houdebine's [revision A driver](https://github.com/mathoudebine/turing-smart-screen-python/blob/main/library/lcd/lcd_comm_rev_a.py).

Pryvox Deck is licensed under the [GNU General Public License, version 3 or later](LICENSE). See [third-party notices](THIRD_PARTY.md) for component licenses and artwork sources.
