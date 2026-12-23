// SPDX-License-Identifier: GPL-3.0-or-later
use crate::sensors::Data;
use std::{
    fs,
    io::{self, Read},
};
const END: usize = 307208;
pub struct Layout {
    pub bytes: Vec<u8>,
}
fn word(s: &[u8], i: usize) -> usize {
    u16::from_le_bytes([s[i], s[i + 1]]) as usize
}
fn len(s: &[u8]) -> usize {
    u32::from_le_bytes(s[14..18].try_into().unwrap()) as usize
}
fn blend(a: u16, b: u16, t: u8) -> u16 {
    if t == 255 {
        return b;
    }
    if t == 0 {
        return a;
    }
    let t = t as u32;
    let ch = |shift: u32, mask: u32| {
        ((((a as u32 >> shift) & mask) * (255 - t) + ((b as u32 >> shift) & mask) * t + 127) / 255)
            << shift
    };
    (ch(0, 31) | ch(5, 63) | ch(11, 31)) as u16
}
fn paint(buf: &mut [u8], i: usize, c: u16, a: u8) {
    if a > 0 {
        let pix = blend(word(buf, i) as u16, c, a);
        buf[i..i + 2].copy_from_slice(&pix.to_le_bytes())
    }
}
fn value(d: &Data, id: u8) -> i32 {
    match id {
        0 => d.cpu,
        1 => d.gpu,
        2 => d.ram,
        3 => d.ct,
        4 => d.gt,
        5 => d.mhz,
        6 => d.vram,
        7 => d.volume,
        8 => d.temp,
        9 => d.disk,
        14 => {
            if d.drive_index() != 0 {
                d.alternate_disk
            } else {
                d.disk
            }
        }
        10 => (d.up * 10.).round() as i32,
        11 => (d.down * 10.).round() as i32,
        _ => -1,
    }
}
fn text(d: &Data, id: u8) -> String {
    let t = &d.time;
    let v = value(d, id);
    match id {
        12 => format!("{:02}:{:02}", t.wHour, t.wMinute),
        13 => format!("{:02}/{:02}/{:04}", t.wDay, t.wMonth, t.wYear),
        _ if v < 0 => "--".to_string(),
        5 => format!("{:.1}", v as f64 / 1000.),
        10 | 11 if v >= 1000 => format!("{:.0}", (v as f64 / 10.).min(9999.)),
        10 | 11 => format!("{:.1}", v as f64 / 10.),
        _ => v.to_string(),
    }
}
impl Layout {
    // Generated from the same editable template as the Studio preview.
    #[allow(dead_code)]
    pub fn builtin() -> Self {
        Self {
            bytes: include_bytes!("../assets/orbit.pd").to_vec(),
        }
    }

    pub fn load() -> io::Result<Self> {
        let mut f = fs::File::open("Activo.tzx")?;
        let mut n = [0u8; 4];
        f.read_exact(&mut n)?;
        let n = u32::from_le_bytes(n) as usize;
        if !(END..=8388608).contains(&n) {
            return Err(io::Error::other("Invalid theme size"));
        }
        let mut b = vec![0; n];
        f.read_exact(&mut b)?;
        if !Self::valid(&b) {
            return Err(io::Error::other("Unsupported theme format"));
        }
        Ok(Self { bytes: b })
    }
    pub fn valid(b: &[u8]) -> bool {
        if b.len() < END || &b[..4] != b"TRZ2" || b[4] > 100 || b[5] > 1 || word(b, 6) > 80 {
            return false;
        }
        let mut s = &b[END..];
        for _ in 0..word(b, 6) {
            if s.len() < 18 {
                return false;
            }
            let (w, h, n) = (word(s, 6), word(s, 8), len(s));
            if w == 0
                || h == 0
                || word(s, 2) + w > 480
                || word(s, 4) + h > 320
                || s[1] > 14
                || (s[1] == 14 && !matches!(s[0], 1 | 4))
                || n + 18 > s.len()
            {
                return false;
            }
            match s[0] {
                1 if s[11] > 0 && n == s[11] as usize * h * 15 => (),
                2 if n == h * 2 => (),
                4 if s[1] == 14 && n == 3 * w * h => (),
                3 if n % 4 == 0
                    && s[18..18 + n]
                        .chunks_exact(4)
                        .all(|p| (p[0] as usize) < w && (p[1] as usize) < h) =>
                {
                    ()
                }
                _ => return false,
            }
            s = &s[18 + n..];
        }
        s.is_empty()
    }
    // Only validated themes reach this point. Each record names its input.
    pub fn inputs(&self) -> u16 {
        let mut mask = 0;
        let mut records = &self.bytes[END..];
        while !records.is_empty() {
            mask |= 1 << records[1];
            records = &records[18 + len(records)..];
        }
        mask
    }
    pub fn render(&self, buf: &mut [u8], d: &Data) {
        buf.copy_from_slice(&self.bytes[8..END]);
        let mut s = &self.bytes[END..];
        while !s.is_empty() {
            let (id, x, y, w, h, n, c) = (
                s[1],
                word(s, 2),
                word(s, 4),
                word(s, 6),
                word(s, 8),
                len(s),
                word(s, 12) as u16,
            );
            let data = &s[18..18 + n];
            let raw = value(d, id).max(0);
            let pct = match id {
                5 => raw / 50,
                6 => raw * 100 / 12288,
                10 | 11 => raw / 10,
                _ => raw,
            }
            .min(100) as usize;
            match s[0] {
                1 => {
                    let cw = s[11] as usize;
                    let txt = text(d, id);
                    let spare = w.saturating_sub(cw * txt.len());
                    let start = match s[10] {
                        1 => spare / 2,
                        2 => spare,
                        _ => 0,
                    };
                    for (j, k) in txt.bytes().enumerate() {
                        let glyph = b"0123456789.:-/ "
                            .iter()
                            .position(|&v| v == k)
                            .unwrap_or(14);
                        let dx = start + j * cw;
                        if dx >= w {
                            break;
                        }
                        for row in 0..h {
                            let p = 2 * ((y + row) * 480 + x + dx);
                            let a = (glyph * h + row) * cw;
                            for col in 0..cw.min(w - dx) {
                                paint(buf, p + 2 * col, c, data[a + col])
                            }
                        }
                    }
                }
                2 => {
                    for row in 0..h {
                        let pos = 2 * ((y + row) * 480 + x);
                        let size = 2 * ((w * pct + 99) / 100);
                        for pixel in buf[pos..pos + size].chunks_exact_mut(2) {
                            pixel.copy_from_slice(&data[row * 2..row * 2 + 2]);
                        }
                    }
                }
                3 => {
                    for p in data.chunks_exact(4) {
                        if (p[2] as usize) >= pct {
                            break;
                        }
                        paint(
                            buf,
                            2 * ((y + p[1] as usize) * 480 + x + p[0] as usize),
                            c,
                            p[3],
                        )
                    }
                }
                4 => {
                    // The three masks share the same clock as the paired percentage.
                    let offset = d.drive_index() * w * h;
                    for row in 0..h {
                        for col in 0..w {
                            paint(
                                buf,
                                2 * ((y + row) * 480 + x + col),
                                c,
                                data[offset + row * w + col],
                            );
                        }
                    }
                }
                _ => unreachable!(),
            }
            s = &s[n + 18..];
        }
    }
}
#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn factory_packet() {
        let layout = Layout::builtin();
        assert!(Layout::valid(&layout.bytes));
        assert_eq!(&layout.bytes[4..6], &[57, 0]);
    }

    // npm-installed playwright-core + node tools/render.cjs --fixtures
    #[test]
    #[ignore = "requires generated JS reference renders"]
    fn preview_matches_monitor() {
        let mut d = Data {
            cpu: 34,
            gpu: 67,
            ram: 58,
            ct: 53,
            gt: 61,
            mhz: 4000,
            vram: 3264,
            volume: 38,
            temp: 42,
            disk: 76,
            alternate_disk: 73,
            up: 1.3,
            down: 18.6,
            time: Default::default(),
        };
        d.time.wHour = 17;
        d.time.wMinute = 42;
        d.time.wDay = 21;
        d.time.wMonth = 12;
        d.time.wYear = 2026;
        for id in ["orbit", "dawn", "pit", "print", "echo", "city", "ion"] {
            let bytes = fs::read(format!("work/tests/{id}.pd")).unwrap();
            assert!(Layout::valid(&bytes), "{id}");
            let skin = Layout { bytes };
            let mut actual = vec![0; 307200];
            skin.render(&mut actual, &d);
            let expected = fs::read(format!("work/tests/{id}.raw")).unwrap();
            assert_eq!(actual.len(), expected.len());
            let diff = actual
                .iter()
                .zip(&expected)
                .filter(|(a, b)| **a != **b)
                .count();
            assert_eq!(diff, 0, "{id}");
            let alt = fs::read(format!("work/tests/{id}-d.raw")).unwrap();
            let mut changes = 0;
            for (i, (a, b)) in actual.iter().zip(&alt).enumerate() {
                if a != b {
                    let pixel = i / 2;
                    assert!(
                        id == "pit"
                            && (267..435).contains(&(pixel % 480))
                            && (269..298).contains(&(pixel / 480))
                    );
                    changes += 1;
                }
            }
            assert_eq!(changes > 0, id == "pit");
            let third = fs::read(format!("work/tests/{id}-f.raw")).unwrap();
            for sec in [0, 4, 5, 9, 10, 14, 15, 59] {
                d.time.wSecond = sec;
                skin.render(&mut actual, &d);
                assert!(
                    actual
                        == match sec / 5 % 3 {
                            0 => &expected,
                            1 => &alt,
                            _ => &third,
                        }
                        .as_slice(),
                    "{id} {sec}"
                );
            }
            d.time.wSecond = 0;
        }
    }

    #[test]
    fn bounds() {
        let mut b = vec![0; END];
        b[..4].copy_from_slice(b"TRZ2");
        assert!(Layout::valid(&b));
        b[6] = 1;
        assert!(!Layout::valid(&b));
        b.extend([
            3, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 4, 0, 0, 0, 0, 0, 0, 255,
        ]);
        assert!(Layout::valid(&b));
        b[END + 18] = 1;
        assert!(!Layout::valid(&b));
    }
}
