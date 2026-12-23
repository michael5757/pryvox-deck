// SPDX-License-Identifier: GPL-3.0-or-later
#![windows_subsystem = "windows"]
mod layout;
mod panel;
mod sensors;
mod tray;
use std::{
    fs::{self, File, OpenOptions},
    io::{self, BufWriter, Write},
    os::windows::{fs::OpenOptionsExt, io::AsRawHandle},
    thread::sleep,
    time::{Duration, Instant},
};
use windows::{
    core::*,
    Win32::{Devices::Communication::*, Foundation::*, System::Registry::*},
};
fn err(msg: &str) -> io::Error {
    io::Error::other(msg)
}
unsafe fn reg(key: PCWSTR, name: PCWSTR) -> String {
    let mut data = [0u16; 128];
    let mut n = 256;
    if RegGetValueW(
        HKEY_LOCAL_MACHINE,
        key,
        name,
        RRF_RT_REG_SZ,
        None,
        Some(data.as_mut_ptr().cast()),
        Some(&mut n),
    ) != NO_ERROR
    {
        return String::new();
    }
    String::from_utf16_lossy(&data[..(n as usize / 2).saturating_sub(1)])
}
fn connect() -> io::Result<(BufWriter<File>, String)> {
    unsafe {
        let active = (0..16).any(|i| {
            reg(
                w!("SYSTEM\\CurrentControlSet\\Services\\usbser\\Enum"),
                PCWSTR(HSTRING::from(i.to_string()).as_ptr()),
            )
            .eq_ignore_ascii_case(r"USB\VID_1A86&PID_5722\USB35INCHIPSV2")
        });
        let port=reg(w!("SYSTEM\\CurrentControlSet\\Enum\\USB\\VID_1A86&PID_5722\\USB35INCHIPSV2\\Device Parameters"),w!("PortName"));
        if !active
            || !port.strip_prefix("COM").is_some_and(|n| {
                n.bytes().all(|b| b.is_ascii_digit()) && matches!(n.parse::<u16>(), Ok(1..=4096))
            })
        {
            return Err(err("Could not find the 3.5-inch TURZX display"));
        }
        let f = OpenOptions::new()
            .read(true)
            .write(true)
            .share_mode(0)
            .open(format!(r"\\.\{port}"))
            .map_err(|e| {
                err(&format!(
                    "{port} ocupado o inaccesible. Cierra UsbMonitor. {e}"
                ))
            })?;
        let h = HANDLE(f.as_raw_handle());
        let mut cfg = DCB::default();
        cfg.DCBlength = std::mem::size_of::<DCB>() as _;
        GetCommState(h, &mut cfg).map_err(io::Error::other)?;
        cfg.BaudRate = 115200;
        cfg.ByteSize = 8;
        cfg.Parity = NOPARITY;
        cfg.StopBits = ONESTOPBIT;
        cfg._bitfield = 1 | 16 | 4096;
        SetCommState(h, &cfg).map_err(io::Error::other)?;
        SetCommTimeouts(
            h,
            &COMMTIMEOUTS {
                WriteTotalTimeoutConstant: 3000,
                ..Default::default()
            },
        )
        .map_err(io::Error::other)?;
        PurgeComm(h, PURGE_RXCLEAR | PURGE_TXCLEAR).map_err(io::Error::other)?;
        Ok((BufWriter::with_capacity(3840, f), port))
    }
}
fn run() -> io::Result<()> {
    let mode = std::env::args().nth(1).unwrap_or_default();
    let preview = matches!(mode.as_str(), "--preview" | "--vista");
    let bench = matches!(mode.as_str(), "--benchmark" | "--prueba");
    if !preview && !bench {
        return live();
    }
    let mut sensors = unsafe { sensors::Sensors::new() };
    let mut frame = vec![0; 307200];
    let mut prev = frame.clone();
    let mut first = true;
    let layout = layout::Layout::load().unwrap_or_else(|_| layout::Layout::builtin());

    let start = Instant::now();
    let mut bytes = Vec::new();
    let mut sizes = vec![];
    loop {
        let now = Instant::now();
        let d = unsafe { sensors.read() };
        layout.render(&mut frame, &d);
        {
            bytes.clear();
            panel::update(&mut bytes, &frame, &prev, first)?;
            sizes.push(bytes.len());
            if (preview && !first) || (bench && start.elapsed().as_secs() >= 30) {
                panel::preview(&frame)?;
                fs::write("Muestra.txt",format!("CPU {}% {} C {} MHz, GPU {}% {} C {} MiB, RAM {}%, C: {}% {} C, volume {}%, network {:.2}/{:.2} MiB/s\nBytes per simulated refresh: {:?}",d.cpu,d.ct,d.mhz,d.gpu,d.gt,d.vram,d.ram,d.disk,d.temp,d.volume,d.up,d.down,sizes))?;
                return Ok(());
            }
        }
        first = false;
        std::mem::swap(&mut frame, &mut prev);
        sleep(Duration::from_secs(1).saturating_sub(now.elapsed()));
    }
}
fn main() {
    if let Ok(exe) = std::env::current_exe() {
        if let Some(dir) = exe.parent() {
            let _ = std::env::set_current_dir(dir);
        }
    }
    if let Err(e) = run() {
        let _ = fs::write("Estado.txt", e.to_string());
        std::process::exit(1)
    }
}

fn modified(path: &str) -> Option<std::time::SystemTime> {
    fs::metadata(path).and_then(|m| m.modified()).ok()
}
fn settings(out: &mut BufWriter<File>, light: u8, flip: bool) -> io::Result<()> {
    let dir = if flip { 103 } else { 102 };
    out.write_all(&[0, 0, 0, 0, 0, 121, dir, 1, 224, 1, 64, 0, 0, 0, 0, 0])?;
    out.flush()?;
    let v = 255 - ((light as u16 * 255 + 50) / 100) as u8;
    out.write_all(&[v >> 2, v << 6, 0, 0, 0, 110])?;
    out.flush()
}
fn command(w: &mut impl Write, code: u8) -> io::Result<()> {
    w.write_all(&[0, 0, 0, 0, 0, code])?;
    w.flush()
}
fn live() -> io::Result<()> {
    use windows::Win32::System::Threading::CreateMutexW;
    let _lock = unsafe {
        let m =
            CreateMutexW(None, false, w!("Local\\PryvoxDeck_Monitor")).map_err(io::Error::other)?;
        if GetLastError() == ERROR_ALREADY_EXISTS {
            return Ok(());
        }
        m
    };
    let tray = unsafe { tray::start().map_err(io::Error::other)? };
    let stop = modified("detener.txt");
    let mut port = None;
    let mut frame = vec![0; 307200];
    let mut prev = frame.clone();
    let mut stamp = modified("Activo.tzx");
    let mut theme = layout::Layout::load().unwrap_or_else(|_| layout::Layout::builtin());
    let mut sensors = unsafe { sensors::Sensors::for_inputs(theme.inputs()) };
    let mut retry = Instant::now();
    let mut last = None;
    let mut status = String::new();
    let mut report = |s: String| {
        if status != s {
            let _ = fs::write("Estado.txt", &s);
            status = s;
        }
    };
    let mut next = Instant::now();
    let mut port_name = String::new();
    let mut suspended = false;
    let mut reset = false;
    let mut repaint = None;
    let mut last_tick = std::time::SystemTime::now();
    let mut last_resume = None::<Instant>;
    let mut reset_on_failure = true;
    while !tray::EXIT.load(std::sync::atomic::Ordering::Relaxed) {
        // Dispatch power messages even if a slow serial write exceeded the refresh period.
        unsafe { tray::wait(0) };
        let event = tray::POWER.swap(0, std::sync::atomic::Ordering::Acquire);
        if event == tray::SUSPEND {
            port = None;
            last = None;
            suspended = true;
            repaint = None;
            report("USB · Suspendido".into());
        }
        let now = Instant::now();
        let gap = last_tick.elapsed().is_ok_and(|d| d.as_secs() >= 10);
        let resume = event == tray::RESUME
            && (suspended || last_resume.is_none_or(|t| now.duration_since(t).as_secs() > 12));
        if event == tray::REPAIR || resume || (gap && event != tray::SUSPEND) {
            last_resume = Some(now);
            port = None;
            last = None;
            repaint = None;
            suspended = false;
            reset = true;
            reset_on_failure = false;
            next = now + Duration::from_millis(if event == tray::REPAIR { 100 } else { 1500 });
            retry = next;
            report("USB · Reconectando".into());
        }
        last_tick = std::time::SystemTime::now();
        if suspended {
            unsafe { tray::wait(1000) };
            continue;
        }
        let wait = next.saturating_duration_since(Instant::now());
        if !wait.is_zero() {
            unsafe { tray::wait(wait.as_millis().max(1) as u32) };
            continue;
        }
        if stop != modified("detener.txt") {
            break;
        }
        next = Instant::now() + Duration::from_secs(1);
        let ts = modified("Activo.tzx");
        let changed = stamp != ts;
        if changed {
            if ts.is_some() {
                if let Ok(v) = layout::Layout::load() {
                    theme = v;
                    stamp = ts
                }
            } else {
                theme = layout::Layout::builtin();
                stamp = ts
            }
        }
        if changed {
            unsafe { sensors.select(theme.inputs()) };
        }
        if port.is_none() && Instant::now() >= retry {
            match connect() {
                Ok((mut p, name)) => {
                    port_name = name;
                    if reset {
                        // Rev A RESET can re-enumerate the display. Never loop resets.
                        reset = false;
                        let result = command(&mut p, 101);
                        drop(p);
                        report(match result {
                            Ok(()) => "USB · Reiniciando pantalla".into(),
                            Err(e) => format!("USB · {e}"),
                        });
                        retry = Instant::now() + Duration::from_secs(5);
                        continue;
                    }
                    port = Some(p);
                    last = None
                }
                Err(e) => {
                    report(format!("USB · {e}"));
                    retry = Instant::now() + Duration::from_secs(5)
                }
            }
        }
        if let Some(out) = port.as_mut() {
            let d = unsafe { sensors.read() };
            theme.render(&mut frame, &d);
            let (light, flip) = (theme.bytes[4], theme.bytes[5] != 0);
            let result = (|| -> io::Result<()> {
                if last.is_none() {
                    command(out, 109)?;
                }
                if last != Some((light, flip)) {
                    settings(out, light, flip)?;
                }
                let full =
                    last.is_none() || changed || repaint.is_some_and(|t| Instant::now() >= t);
                panel::update(out, &frame, &prev, full)?;
                if last.is_none() {
                    repaint = Some(Instant::now() + Duration::from_secs(3))
                } else if full {
                    repaint = None;
                }
                Ok(())
            })();
            match result {
                Ok(()) => {
                    last = Some((light, flip));
                    std::mem::swap(&mut frame, &mut prev);
                    if repaint.is_none() {
                        reset_on_failure = true
                    }
                    report(format!("Connected · {port_name}"))
                }
                Err(e) => {
                    report(format!("USB · {e}"));
                    // Discard buffered pixels instead of flushing a failed frame on Drop.
                    if let Some(writer) = port.take() {
                        let _ = writer.into_parts();
                    }
                    last = None;
                    if reset_on_failure {
                        reset = true;
                        reset_on_failure = false;
                    }
                    retry = Instant::now() + Duration::from_secs(4)
                }
            }
        }
    }
    drop(port);
    unsafe { tray::close(tray) };
    report("Detenido.".to_owned());
    Ok(())
}

#[test]
fn switch_inputs() {
    unsafe {
        let mut sensors = sensors::Sensors::for_inputs(0);
        let d = sensors.read();
        assert_eq!((d.volume, d.ram, d.cpu, d.disk), (-1, -1, -1, -1));
        sensors.select(1 << 2);
        let d = sensors.read();
        assert!((0..=100).contains(&d.ram));
        sensors.select(1 << 7);
        assert_eq!(sensors.read().ram, -1);
        sensors.select(0);
        assert_eq!(sensors.read().volume, -1);
    }
}
