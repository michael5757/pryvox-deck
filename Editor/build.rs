// SPDX-License-Identifier: GPL-3.0-or-later
fn main() {
    let mut p = std::path::PathBuf::from(std::env::var("CARGO_MANIFEST_DIR").unwrap());
    if p.ends_with("Editor") {
        p.pop();
    }
    let r = p.join("assets/studio.res");
    println!("cargo:rustc-link-arg={}", r.display());
    println!("cargo:rerun-if-changed={}", r.display());
}
