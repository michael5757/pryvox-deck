// SPDX-License-Identifier: GPL-3.0-or-later
// Protocol reference: turing-smart-screen-python / lcd_comm_rev_a.py
// Copyright (C) 2021 Matthieu Houdebine (mathoudebine)
// Adapted to Rust for Pryvox Deck on 2026-12-21 by Pryvox Deck contributors.
use std::io::{self, Write};
pub fn preview(buf: &[u8]) -> io::Result<()> {
    let mut f = std::io::BufWriter::new(std::fs::File::create("Vista.bmp")?);
    f.write_all(b"BM")?;
    for i in [
        307266i32, 0, 66, 40, 480, -320, 0x100001, 3, 307200, 0, 0, 0, 0, 0xf800, 0x7e0, 0x1f,
    ] {
        f.write_all(&i.to_le_bytes())?
    }
    f.write_all(buf)?;
    f.flush()
}
// Dirty rectangles aligned to USB packets. Every pixel belongs to a tile.
pub fn update(out: &mut impl Write, buf: &[u8], old: &[u8], full: bool) -> io::Result<()> {
    let rects = &[
        (0, 0, 124, 144),
        (124, 0, 116, 144),
        (240, 0, 116, 144),
        (356, 0, 124, 144),
        (0, 144, 110, 58),
        (110, 144, 94, 58),
        (204, 144, 100, 58),
        (304, 144, 176, 58),
        (0, 202, 162, 118),
        (162, 202, 156, 118),
        (318, 202, 162, 118),
    ];
    if full {
        return send(out, buf, 0, 0, 479, 319);
    }
    for &(x, y, w, h) in rects {
        let (mut left, mut right, mut top, mut bottom) = (x + w, 0, y + h, 0);
        for row in y..y + h {
            let start = 2 * (row * 480 + x);
            let a = &buf[start..start + w * 2];
            let b = &old[start..start + w * 2];
            if a == b {
                continue;
            }
            // Only extend the bounds by whole USB packets. The first and
            // last packet may be shared with a neighbouring tile.
            let mut lo = x;
            let mut hi = x + w;
            while lo < left {
                let next = ((lo | 31) + 1).min(hi);
                let part = 2 * (lo - x)..2 * (next - x);
                if a[part.clone()] != b[part] {
                    left = lo & !31;
                    break;
                }
                lo = next;
            }
            while hi > right {
                let prev = ((hi - 1) & !31).max(x);
                let part = 2 * (prev - x)..2 * (hi - x);
                if a[part.clone()] != b[part] {
                    right = (hi - 1) | 31;
                    break;
                }
                hi = prev;
            }
            top = top.min(row);
            bottom = row;
        }
        if left <= right {
            send(out, buf, left, top, right, bottom)?;
            std::thread::sleep(std::time::Duration::from_millis(3));
        }
    }
    Ok(())
}
fn send(
    out: &mut impl Write,
    buf: &[u8],
    x: usize,
    y: usize,
    r: usize,
    b: usize,
) -> io::Result<()> {
    out.write_all(&[
        (x >> 2) as u8,
        ((x << 6) | (y >> 4)) as u8,
        ((y << 4) | (r >> 6)) as u8,
        ((r << 2) | (b >> 8)) as u8,
        b as u8,
        197,
    ])?;
    out.flush()?;
    for row in y..=b {
        out.write_all(&buf[2 * (480 * row + x)..2 * (480 * row + r + 1)])?
    }
    out.flush()
}
#[cfg(test)]
mod tests {
    use super::*;
    use crate::{layout::Layout, sensors::Data};
    fn apply(mut bytes: &[u8], dst: &mut [u8]) {
        while !bytes.is_empty() {
            let h = &bytes[..6];
            assert_eq!(h[5], 197);
            let x = (h[0] as usize) * 4 + (h[1] >> 6) as usize;
            let y = (h[1] as usize % 64) * 16 + (h[2] >> 4) as usize;
            let r = (h[2] as usize % 16) * 64 + (h[3] >> 2) as usize;
            let b = (h[3] as usize % 4) * 256 + h[4] as usize;
            assert!(x <= r && r < 480 && y <= b && b < 320);
            bytes = &bytes[6..];
            let n = 2 * (r - x + 1);
            for row in y..=b {
                let pos = 2 * (row * 480 + x);
                dst[pos..pos + n].copy_from_slice(&bytes[..n]);
                bytes = &bytes[n..];
            }
        }
    }
    #[test]
    fn packet_boundaries() {
        let old = vec![0; 307200];
        let mut frame = old.clone();
        for x in [
            0, 1, 31, 32, 63, 64, 109, 110, 123, 124, 161, 162, 203, 204, 239, 240, 303, 304, 317,
            318, 355, 356, 478, 479,
        ] {
            for y in [0, 143, 144, 201, 202, 319] {
                let pos = (y * 480 + x) * 2 + y % 2;
                frame[pos] = 1;
                let mut bytes = Vec::new();
                update(&mut bytes, &frame, &old, false).unwrap();
                assert_eq!(bytes.len(), 6 + 64);
                let mut dst = old.clone();
                apply(&bytes, &mut dst);
                assert!(frame == dst);
                frame[pos] = 0;
            }
        }
    }
    #[test]
    fn roundtrip() {
        let mut d = Data {
            cpu: 100,
            gpu: 100,
            ct: 100,
            gt: 100,
            ram: 100,
            disk: 100,
            alternate_disk: 73,
            temp: 100,
            mhz: 4000,
            volume: 100,
            up: 1024.,
            down: 0.5,
            vram: 12288,
            time: Default::default(),
        };
        let skin = Layout::builtin();
        let mut buf = vec![0; 307200];
        let mut dst = buf.clone();
        for (step, n) in [100, 1, 0, -1, 53, 99, 100].into_iter().enumerate() {
            d.cpu = n;
            d.gpu = n;
            d.ct = n;
            d.gt = n;
            d.ram = n;
            d.volume = n;
            d.temp = n;
            d.disk = n;
            d.vram = n * 100;
            d.time.wMinute = n.max(0) as u16 % 60;
            skin.render(&mut buf, &d);
            let mut bytes = vec![];
            update(&mut bytes, &buf, &dst, step == 0).unwrap();
            apply(&bytes, &mut dst);
            assert!(buf == dst);
            bytes.clear();
            update(&mut bytes, &buf, &dst, false).unwrap();
            assert!(bytes.is_empty());
        }
    }
}
