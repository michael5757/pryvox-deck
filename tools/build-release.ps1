# SPDX-License-Identifier: GPL-3.0-or-later
# Run from the repository root. Cargo accepts unit separators for paths with spaces.
$ErrorActionPreference = 'Stop'
$separator = [char]31
$flags = @()
if ($env:CARGO_ENCODED_RUSTFLAGS) {
    $flags += $env:CARGO_ENCODED_RUSTFLAGS.Split($separator)
} elseif ($env:RUSTFLAGS) {
    $flags += $env:RUSTFLAGS.Trim() -split '\s+'
}
$homeDir = [Environment]::GetFolderPath('UserProfile')
$cargoHome = if ($env:CARGO_HOME) { $env:CARGO_HOME } else { Join-Path $homeDir '.cargo' }
$rustupHome = if ($env:RUSTUP_HOME) { $env:RUSTUP_HOME } else { Join-Path $homeDir '.rustup' }
# rustc applies the last matching prefix first.
$flags += @(
    "--remap-path-prefix=$homeDir=home"
    "--remap-path-prefix=$rustupHome=toolchain"
    "--remap-path-prefix=$cargoHome=dependencies"
    "--remap-path-prefix=$PWD=project"
    "--remap-path-prefix=$env:CARGO_TARGET_DIR=output"
)
$env:CARGO_ENCODED_RUSTFLAGS = $flags -join $separator
cargo build --release --locked
if ($LASTEXITCODE) { exit $LASTEXITCODE }
cargo build --release --locked --manifest-path Editor\Cargo.toml
exit $LASTEXITCODE
