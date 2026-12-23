# Changelog

## [1.1.0](https://github.com/michael5757/pryvox-deck/releases/tag/v1.1.0)

Version 1.1.0 brings the Windows monitor and Studio together under one version number.

### Monitor

- Windows now renders the tray menu using Per-Monitor DPI Awareness V2. This fixes blurry menu text on scaled displays.
- The monitor detects the COM port Windows assigns to the supported 3.5-inch TURZX panel. Earlier builds required a fixed port.
- The monitor reconnects after Windows resumes from sleep. Use **Restart USB display** in the tray menu to recover a stalled panel without closing the monitor.
- The monitor polls the sensors used by the current layout and checks changed pixels in USB packet groups. The refresh interval stays at one second and the display uses 480 Ã— 320 RGB565 pixels.
- The tray uses a prepared icon and loads the shell notification library only when needed.

### Studio and themes

- Studio reuses drawing buffers and layer masks, converts only changed preview regions to RGBA and shares background images across the 24 undo steps.
- Minimizing Studio pauses its sensor polling and asks WebView2 to reduce resident memory. Restoring the window requests a fresh sample. The separate monitor keeps updating the panel.
- All seven built-in themes have refreshed artwork and black backgrounds. Vector cycles through drive usage for C, D and F every five seconds. Unavailable readings appear as dashes.

### Installation and upgrade

Download the Windows x64 ZIP and extract it to a writable folder. Studio requires Microsoft Edge WebView2. Start PryvoxDeckStudio.exe to launch both programs.

To upgrade, close Studio, quit the monitor from its tray menu and back up your current folder. Replace both executables together. Keep Activo.tzx, Temas, Idioma.txt and WebView to preserve your layout, saved themes, language and browser profile.

The supported panel is the 3.5-inch TURZX revision A with USB35INCHIPSV2. This release does not add other panel sizes. MSI Afterburner supplies CPU and GPU readings.
