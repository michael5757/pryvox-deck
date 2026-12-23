// SPDX-License-Identifier: GPL-3.0-or-later
fn main() {
    // Configure DPI before Windows creates the tray owner window.
    let manifest = std::path::PathBuf::from(std::env::var_os("CARGO_MANIFEST_DIR").unwrap())
        .join("dpi.manifest");
    println!("cargo:rerun-if-changed=dpi.manifest");
    println!("cargo:rustc-link-arg-bin=PryvoxDeck=/MANIFEST:EMBED");
    println!(
        "cargo:rustc-link-arg-bin=PryvoxDeck=/MANIFESTINPUT:{}",
        manifest.display()
    );
    let mut p = std::path::PathBuf::from(std::env::var("CARGO_MANIFEST_DIR").unwrap());
    if p.ends_with("Editor") {
        p.pop();
    }
    let r = p.join("assets/app.res");
    println!("cargo:rustc-link-arg={}", r.display());
    println!("cargo:rerun-if-changed={}", r.display());
}
