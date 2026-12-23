# Credits and license notices

Copyright © 2026 Pryvox Deck contributors.

The project code, logo, theme definitions and original artwork are distributed under the [GNU General Public License](LICENSE), version 3 or, at your option, any later version. Pryvox Deck comes without warranty. Third-party components retain their own notices and license terms.

## USB display support

[panel.rs](src/panel.rs) adapts the revision A display commands from [turing-smart-screen-python](https://github.com/mathoudebine/turing-smart-screen-python/blob/main/library/lcd/lcd_comm_rev_a.py) to Rust. Copyright © 2021 Matthieu Houdebine (mathoudebine). The upstream file is licensed under GPL-3.0-or-later. The Rust implementation adds region comparisons and aligns updates to USB packet boundaries.

## Artwork and sample data

Orbit grew out of a hardware monitoring layout with side-by-side CPU and GPU gauges. Its segmented rings, lettering, status bar and lower panels are drawn by the [theme code](Editor/ui/themes.js), [background renderer](Editor/ui/art.js) and [glyph definitions](Editor/ui/lettering.js). The same renderer generates the other six layouts. The [project mark](assets/mark.svg) is stored as vector paths.

The [preview generator](tools/render.cjs) uses fixed sample values. The gallery contains renders of the project themes. The repository excludes vendor themes, vendor binaries, system font files and personal profiles. Check the rights to any pictures or fonts you import before sharing a custom theme.

## Build and runtime components

- The Rust bindings for WebView2 use [Bill Avery's MIT license](https://github.com/wravery/webview2-rs). The loader from Microsoft WebView2 SDK 1.0.3650.58 has separate [terms](licenses/WebView2-LICENSE.txt) and [notices](licenses/WebView2-NOTICE.txt).
- Studio uses the separately installed WebView2 Runtime. MSI Afterburner supplies sensor readings through shared memory. Neither application is part of this source archive.
- The preview generator uses playwright-core 1.66.1. See its [license](licenses/Playwright-LICENSE.txt) and [notices](licenses/Playwright-NOTICE.txt).

When distributing a build, provide the corresponding source for that build under the terms of the GPL. Include the license and notices, and check the [Rust standard library notices](https://github.com/rust-lang/rust/blob/master/COPYRIGHT) for the toolchain you used.

## Rust dependencies

This inventory covers both Cargo lockfiles for Windows x64 MSVC, including build dependencies. The last column refers to numbered sections in the [collected license texts](licenses/Rust-dependencies.txt).

| Package | Declared license | Notice IDs |
| --- | --- | --- |
| [base64-0.22.1](https://crates.io/crates/base64/0.22.1) | MIT OR Apache-2.0 | 6, 7 |
| [bitflags-2.13.2](https://crates.io/crates/bitflags/2.13.2) | MIT OR Apache-2.0 | 6, 8 |
| [bytes-1.12.2](https://crates.io/crates/bytes/1.12.2) | MIT | 9 |
| [cfg-if-1.0.5](https://crates.io/crates/cfg-if/1.0.5) | MIT OR Apache-2.0 | 6, 10 |
| [cookie-0.18.4](https://crates.io/crates/cookie/0.18.4) | MIT OR Apache-2.0 | 11, 12 |
| [crossbeam-channel-0.5.17](https://crates.io/crates/crossbeam-channel/0.5.17) | MIT OR Apache-2.0 | 6, 13, 14 |
| [crossbeam-utils-0.8.23](https://crates.io/crates/crossbeam-utils/0.8.23) | MIT OR Apache-2.0 | 6, 13 |
| [deranged-0.5.9](https://crates.io/crates/deranged/0.5.9) | MIT OR Apache-2.0 | 15, 16 |
| [displaydoc-0.2.7](https://crates.io/crates/displaydoc/0.2.7) | MIT OR Apache-2.0 | 6, 2 |
| [dpi-0.1.2](https://crates.io/crates/dpi/0.1.2) | Apache-2.0 AND MIT | 17, 18 |
| [dunce-1.0.5](https://crates.io/crates/dunce/1.0.5) | CC0-1.0 OR MIT-0 OR Apache-2.0 | 19 |
| [form_urlencoded-1.2.3](https://crates.io/crates/form_urlencoded/1.2.3) | MIT OR Apache-2.0 | 6, 20 |
| [http-1.6.0](https://crates.io/crates/http/1.6.0) | MIT OR Apache-2.0 | 21, 22 |
| [icu_collections-2.4.0](https://crates.io/crates/icu_collections/2.4.0) | Unicode-3.0 | 23 |
| [icu_locale_core-2.4.0](https://crates.io/crates/icu_locale_core/2.4.0) | Unicode-3.0 | 23 |
| [icu_normalizer-2.4.0](https://crates.io/crates/icu_normalizer/2.4.0) | Unicode-3.0 | 23 |
| [icu_normalizer_data-2.4.0](https://crates.io/crates/icu_normalizer_data/2.4.0) | Unicode-3.0 | 23 |
| [icu_properties-2.4.0](https://crates.io/crates/icu_properties/2.4.0) | Unicode-3.0 | 23 |
| [icu_properties_data-2.4.0](https://crates.io/crates/icu_properties_data/2.4.0) | Unicode-3.0 | 23 |
| [icu_provider-2.4.0](https://crates.io/crates/icu_provider/2.4.0) | Unicode-3.0 | 23 |
| [idna-1.1.0](https://crates.io/crates/idna/1.1.0) | MIT OR Apache-2.0 | 6, 24 |
| [idna_adapter-1.2.2](https://crates.io/crates/idna_adapter/1.2.2) | Apache-2.0 OR MIT | 6, 25 |
| [itoa-1.0.19](https://crates.io/crates/itoa/1.0.19) | MIT OR Apache-2.0 | 1, 2 |
| [libc-0.2.192](https://crates.io/crates/libc/0.2.192) | MIT OR Apache-2.0 | 1, 26 |
| [litemap-0.8.3](https://crates.io/crates/litemap/0.8.3) | Unicode-3.0 | 23 |
| [lock_api-0.4.14](https://crates.io/crates/lock_api/0.4.14) | MIT OR Apache-2.0 | 6, 27 |
| [log-0.4.35](https://crates.io/crates/log/0.4.35) | MIT OR Apache-2.0 | 6, 8 |
| [memchr-2.8.4](https://crates.io/crates/memchr/2.8.4) | Unlicense OR MIT | 28, 29, 30 |
| [num-conv-0.2.2](https://crates.io/crates/num-conv/0.2.2) | MIT OR Apache-2.0 | 31, 32 |
| [once_cell-1.21.4](https://crates.io/crates/once_cell/1.21.4) | MIT OR Apache-2.0 | 6, 2 |
| [parking_lot-0.12.5](https://crates.io/crates/parking_lot/0.12.5) | MIT OR Apache-2.0 | 6, 27 |
| [parking_lot_core-0.9.12](https://crates.io/crates/parking_lot_core/0.9.12) | MIT OR Apache-2.0 | 6, 27 |
| [percent-encoding-2.3.2](https://crates.io/crates/percent-encoding/2.3.2) | MIT OR Apache-2.0 | 6, 24 |
| [potential_utf-0.1.6](https://crates.io/crates/potential_utf/0.1.6) | Unicode-3.0 | 23 |
| [powerfmt-0.2.1](https://crates.io/crates/powerfmt/0.2.1) | MIT OR Apache-2.0 | 33, 34 |
| [proc-macro2-1.0.107](https://crates.io/crates/proc-macro2/1.0.107) | MIT OR Apache-2.0 | 1, 2 |
| [quote-1.0.47](https://crates.io/crates/quote/1.0.47) | MIT OR Apache-2.0 | 1, 2 |
| [raw-window-handle-0.6.2](https://crates.io/crates/raw-window-handle/0.6.2) | MIT OR Apache-2.0 OR Zlib | 31, 35, 36 |
| [scopeguard-1.2.0](https://crates.io/crates/scopeguard/1.2.0) | MIT OR Apache-2.0 | 6, 37 |
| [serde-1.0.230](https://crates.io/crates/serde/1.0.230) | MIT OR Apache-2.0 | 1, 2 |
| [serde_core-1.0.230](https://crates.io/crates/serde_core/1.0.230) | MIT OR Apache-2.0 | 1, 2 |
| [serde_json-1.0.157](https://crates.io/crates/serde_json/1.0.157) | MIT OR Apache-2.0 | 1, 2 |
| [smallvec-1.16.7](https://crates.io/crates/smallvec/1.16.7) | MIT OR Apache-2.0 | 6, 38 |
| [stable_deref_trait-1.2.1](https://crates.io/crates/stable_deref_trait/1.2.1) | MIT OR Apache-2.0 | 6, 39 |
| [syn-2.0.119](https://crates.io/crates/syn/2.0.119) | MIT OR Apache-2.0 | 1, 2 |
| [syn-3.0.10](https://crates.io/crates/syn/3.0.10) | MIT OR Apache-2.0 | 1, 2 |
| [synstructure-0.14.0](https://crates.io/crates/synstructure/0.14.0) | MIT | 40 |
| [tao-0.34.8](https://crates.io/crates/tao/0.34.8) | Apache-2.0 | 17, 41 |
| [thiserror-2.0.21](https://crates.io/crates/thiserror/2.0.21) | MIT OR Apache-2.0 | 1, 2 |
| [thiserror-impl-2.0.21](https://crates.io/crates/thiserror-impl/2.0.21) | MIT OR Apache-2.0 | 1, 2 |
| [time-0.3.55](https://crates.io/crates/time/0.3.55) | MIT OR Apache-2.0 | 31, 42 |
| [time-core-0.1.9](https://crates.io/crates/time-core/0.1.9) | MIT OR Apache-2.0 | 31, 42 |
| [time-macros-0.2.32](https://crates.io/crates/time-macros/0.2.32) | MIT OR Apache-2.0 | 31, 42 |
| [tinystr-0.8.5](https://crates.io/crates/tinystr/0.8.5) | Unicode-3.0 | 23 |
| [unicode-ident-1.0.27](https://crates.io/crates/unicode-ident/1.0.27) | (MIT OR Apache-2.0) AND Unicode-3.0 | 1, 2, 3 |
| [unicode-segmentation-1.14.0](https://crates.io/crates/unicode-segmentation/1.14.0) | MIT OR Apache-2.0 | 43, 6, 44 |
| [url-2.5.9](https://crates.io/crates/url/2.5.9) | MIT OR Apache-2.0 | 6, 24 |
| [utf8_iter-1.1.0](https://crates.io/crates/utf8_iter/1.1.0) | Apache-2.0 OR MIT | 45, 46, 47 |
| [utf_types-1.0.0](https://crates.io/crates/utf_types/1.0.0) | Apache-2.0 OR MIT | 48, 46, 47 |
| [version_check-0.9.5](https://crates.io/crates/version_check/0.9.5) | MIT/Apache-2.0 | 6, 49 |
| [webview2-com-0.38.2](https://crates.io/crates/webview2-com/0.38.2) | MIT | 50 |
| [webview2-com-macros-0.8.1](https://crates.io/crates/webview2-com-macros/0.8.1) | MIT | 50 |
| [webview2-com-sys-0.38.2](https://crates.io/crates/webview2-com-sys/0.38.2) | MIT | 50 |
| [windows-0.58.0](https://crates.io/crates/windows/0.58.0) | MIT OR Apache-2.0 | 4, 5 |
| [windows-0.61.3](https://crates.io/crates/windows/0.61.3) | MIT OR Apache-2.0 | 4, 5 |
| [windows-collections-0.2.0](https://crates.io/crates/windows-collections/0.2.0) | MIT OR Apache-2.0 | 4, 5 |
| [windows-core-0.58.0](https://crates.io/crates/windows-core/0.58.0) | MIT OR Apache-2.0 | 4, 5 |
| [windows-core-0.61.2](https://crates.io/crates/windows-core/0.61.2) | MIT OR Apache-2.0 | 4, 5 |
| [windows-future-0.2.1](https://crates.io/crates/windows-future/0.2.1) | MIT OR Apache-2.0 | 4, 5 |
| [windows-implement-0.58.0](https://crates.io/crates/windows-implement/0.58.0) | MIT OR Apache-2.0 | 4, 5 |
| [windows-implement-0.60.2](https://crates.io/crates/windows-implement/0.60.2) | MIT OR Apache-2.0 | 4, 5 |
| [windows-interface-0.58.0](https://crates.io/crates/windows-interface/0.58.0) | MIT OR Apache-2.0 | 4, 5 |
| [windows-interface-0.59.3](https://crates.io/crates/windows-interface/0.59.3) | MIT OR Apache-2.0 | 4, 5 |
| [windows-link-0.1.3](https://crates.io/crates/windows-link/0.1.3) | MIT OR Apache-2.0 | 4, 5 |
| [windows-link-0.2.1](https://crates.io/crates/windows-link/0.2.1) | MIT OR Apache-2.0 | 4, 5 |
| [windows-numerics-0.2.0](https://crates.io/crates/windows-numerics/0.2.0) | MIT OR Apache-2.0 | 4, 5 |
| [windows-result-0.2.0](https://crates.io/crates/windows-result/0.2.0) | MIT OR Apache-2.0 | 4, 5 |
| [windows-result-0.3.4](https://crates.io/crates/windows-result/0.3.4) | MIT OR Apache-2.0 | 4, 5 |
| [windows-strings-0.1.0](https://crates.io/crates/windows-strings/0.1.0) | MIT OR Apache-2.0 | 4, 5 |
| [windows-strings-0.4.2](https://crates.io/crates/windows-strings/0.4.2) | MIT OR Apache-2.0 | 4, 5 |
| [windows-targets-0.52.6](https://crates.io/crates/windows-targets/0.52.6) | MIT OR Apache-2.0 | 4, 5 |
| [windows-threading-0.1.0](https://crates.io/crates/windows-threading/0.1.0) | MIT OR Apache-2.0 | 4, 5 |
| [windows-version-0.1.7](https://crates.io/crates/windows-version/0.1.7) | MIT OR Apache-2.0 | 4, 5 |
| [windows_x86_64_msvc-0.52.6](https://crates.io/crates/windows_x86_64_msvc/0.52.6) | MIT OR Apache-2.0 | 4, 5 |
| [writeable-0.6.4](https://crates.io/crates/writeable/0.6.4) | Unicode-3.0 | 23 |
| [wry-0.53.5](https://crates.io/crates/wry/0.53.5) | Apache-2.0 OR MIT | 6, 51, 52 |
| [yoke-0.8.4](https://crates.io/crates/yoke/0.8.4) | Unicode-3.0 | 23 |
| [yoke-derive-0.8.4](https://crates.io/crates/yoke-derive/0.8.4) | Unicode-3.0 | 23 |
| [zerofrom-0.1.8](https://crates.io/crates/zerofrom/0.1.8) | Unicode-3.0 | 23 |
| [zerofrom-derive-0.1.8](https://crates.io/crates/zerofrom-derive/0.1.8) | Unicode-3.0 | 23 |
| [zerotrie-0.2.5](https://crates.io/crates/zerotrie/0.2.5) | Unicode-3.0 | 23 |
| [zerovec-0.11.9](https://crates.io/crates/zerovec/0.11.9) | Unicode-3.0 | 23 |
| [zerovec-derive-0.11.7](https://crates.io/crates/zerovec-derive/0.11.7) | Unicode-3.0 | 23 |
| [zmij-1.0.23](https://crates.io/crates/zmij/1.0.23) | MIT | 2 |
