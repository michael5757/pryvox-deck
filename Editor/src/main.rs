// SPDX-License-Identifier: GPL-3.0-or-later
#![windows_subsystem = "windows"]
#[allow(dead_code)]
#[path = "../../src/layout.rs"]
mod layout;
#[path = "../../src/sensors.rs"]
mod sensors;
use base64::{engine::general_purpose::STANDARD, Engine};
use serde_json::{json, Value};
use wry::{MemoryUsageLevel, WebViewExtWindows};
use std::{
    fs,
    io::{self, Write},
    path::{Path, PathBuf},
    process::Command,
    time::{Duration, Instant},
};
use tao::{
    dpi::LogicalSize,
    event::{Event, WindowEvent},
    event_loop::{ControlFlow, EventLoopBuilder},
    window::WindowBuilder,
};
use windows::{
    core::*,
    Win32::{
        Foundation::*,
        System::{Registry::*, Threading::*},
        UI::WindowsAndMessaging::*,
    },
};
const APP: &str = "Pryvox Deck Studio";
fn file(id: &str) -> io::Result<PathBuf> {
    if id.len() != 16 || !id.bytes().all(|b| b.is_ascii_hexdigit()) {
        return Err(io::Error::other("id"));
    }
    Ok(Path::new("Temas").join(format!("{id}.json")))
}
fn names() -> Vec<Value> {
    let mut list = Vec::new();
    if let Ok(files) = fs::read_dir("Temas") {
        for e in files.flatten() {
            let p = e.path();
            let id = p.file_stem().and_then(|s| s.to_str()).unwrap_or("");
            if file(id).ok().as_ref() != Some(&p) {
                continue;
            }
            if let Some(v) = doc(&p) {
                list.push(json!([id, v["name"]]))
            }
        }
    }
    list.sort_by(|a, b| a[1].as_str().cmp(&b[1].as_str()));
    list
}
fn doc(p: &Path) -> Option<Value> {
    let b = fs::read(p).ok()?;
    let offset = if p.ends_with("Activo.tzx") {
        4 + u32::from_le_bytes(b.get(..4)?.try_into().ok()?) as usize
    } else {
        0
    };
    serde_json::from_slice(b.get(offset..)?).ok()
}
fn atomic(p: &Path, data: &[u8]) -> io::Result<()> {
    let tmp = p.with_extension("tmp");
    {
        let mut f = fs::File::create(&tmp)?;
        f.write_all(data)?;
        f.sync_all()?;
    }
    fs::rename(tmp, p)
}
unsafe fn startup(set: Option<bool>) -> bool {
    let mut h = HKEY::default();
    if RegOpenKeyExW(
        HKEY_CURRENT_USER,
        w!("Software\\Microsoft\\Windows\\CurrentVersion\\Run"),
        0,
        KEY_READ | KEY_SET_VALUE,
        &mut h,
    ) != ERROR_SUCCESS
    {
        return false;
    }
    let key = w!("PryvoxDeck");
    let Ok(exe) = std::env::current_exe() else {
        let _ = RegCloseKey(h);
        return false;
    };
    let monitor = exe.with_file_name("PryvoxDeck.exe");
    let s: Vec<u16> = format!("\"{}\"\0", monitor.display())
        .encode_utf16()
        .collect();
    let data = std::slice::from_raw_parts(s.as_ptr() as *const u8, s.len() * 2);
    if let Some(enable) = set {
        if enable {
            let _ = RegSetValueExW(h, key, 0, REG_SZ, Some(data));
        } else {
            let _ = RegDeleteValueW(h, key);
        }
    }
    let mut bytes = [0u8; 512];
    let mut n = 512;
    let ok = RegGetValueW(
        h,
        None,
        key,
        RRF_RT_REG_SZ,
        None,
        Some(bytes.as_mut_ptr().cast()),
        Some(&mut n),
    ) == ERROR_SUCCESS
        && data == &bytes[..n as usize];
    let _ = RegCloseKey(h);
    ok
}
fn running() -> bool {
    unsafe {
        if let Ok(m) = OpenMutexW(
            SYNCHRONIZATION_ACCESS_RIGHTS(0x100000),
            false,
            w!("Local\\PryvoxDeck_Monitor"),
        ) {
            let _ = CloseHandle(m);
            true
        } else {
            false
        }
    }
}
fn monitor() {
    if !running() {
        let _ = Command::new(r".\PryvoxDeck.exe").spawn();
    }
}
fn handle(req: Value) -> io::Result<Value> {
    let id = req["id"].as_str().unwrap_or("");
    let d = &req["doc"];
    match req["op"].as_str().unwrap_or("") {
        "init" => Ok(
            json!({"op":"init","startup":unsafe{startup(None)},"lang":fs::read_to_string("Idioma.txt").unwrap_or_else(|_|"en".to_owned()),"doc":doc(Path::new("Activo.tzx")),"themes":names()}),
        ),
        "run" => {
            monitor();
            Ok(json!({"op":"run"}))
        }
        "language" => {
            if ["es", "en", "zh", "fr", "hi", "ar"].contains(&id) {
                atomic(Path::new("Idioma.txt"), id.as_bytes())?
            }
            Ok(Value::Null)
        }
        "startup" => Ok(json!({"op":"startup","enabled":unsafe{startup(req["on"].as_bool())}})),
        "save" if d.is_object() => {
            atomic(&file(id)?, &serde_json::to_vec(d)?)?;
            Ok(json!({"op":"saved","themes":names()}))
        }
        "load" => Ok(json!({"op":"load","doc":doc(&file(id)?)})),
        "delete" => {
            fs::remove_file(file(id)?)?;
            Ok(json!({"op":"list","themes":names()}))
        }
        "apply" if d.is_object() => {
            let packed = STANDARD
                .decode(req["data"].as_str().unwrap_or(""))
                .map_err(io::Error::other)?;
            if packed.len() > 8388608 || !layout::Layout::valid(&packed) {
                return Err(io::Error::other("format"));
            }
            let mut body = Vec::with_capacity(4 + packed.len() + 8192);
            body.extend_from_slice(&(packed.len() as u32).to_le_bytes());
            body.extend_from_slice(&packed);
            serde_json::to_writer(&mut body, d)?;
            atomic(Path::new("Activo.tzx"), &body)?;
            Ok(json!({"op":"applied","seq":req["seq"]}))
        }
        _ => Err(io::Error::other("op")),
    }
}
fn main() {
    let dir = std::env::current_exe()
        .unwrap()
        .parent()
        .unwrap()
        .to_path_buf();
    std::env::set_current_dir(&dir).unwrap();
    let _ = fs::create_dir_all("Temas");
    let _ = fs::create_dir_all("work");
    std::env::set_var("WEBVIEW2_USER_DATA_FOLDER", dir.join("WebView"));
    std::env::set_var("TEMP", dir.join("work"));
    std::env::set_var("TMP", dir.join("work"));
    unsafe {
        if let Ok(w) = FindWindowW(None, &HSTRING::from(APP)) {
            let _ = ShowWindow(w, SW_RESTORE);
            let _ = SetForegroundWindow(w);
            return;
        }
    }
    monitor();
    let event_loop = EventLoopBuilder::<String>::with_user_event().build();
    let proxy = event_loop.create_proxy();
    let rgba = include_bytes!("../../assets/mark.rgba").to_vec();
    let win = WindowBuilder::new()
        .with_window_icon(tao::window::Icon::from_rgba(rgba, 32, 32).ok())
        .with_title(APP)
        .with_inner_size(LogicalSize::new(1300., 810.))
        .with_min_inner_size(LogicalSize::new(930., 590.))
        .with_theme(Some(tao::window::Theme::Dark))
        .build(&event_loop)
        .unwrap();
    if let Some(m) = win.current_monitor() {
        let sz = m.size().to_logical::<f64>(m.scale_factor());
        if sz.width < 1340. || sz.height < 905. {
            win.set_maximized(true)
        } else {
            win.set_outer_position(tao::dpi::LogicalPosition::new(
                (sz.width - 1300.) / 2.,
                (sz.height - 870.) / 2.,
            ))
        }
    }
    let html = include_str!("../ui/index.html")
        .replace("/*CSS*/", include_str!("../ui/style.css"))
        .replace(
            "/*JS*/",
            concat!(
                include_str!("../ui/assets.js"),
                "\n",
                include_str!("../ui/i18n.js"),
                "\n",
                include_str!("../ui/lettering.js"),
                "\n",
                include_str!("../ui/art.js"),
                "\n",
                include_str!("../ui/themes.js"),
                "\n",
                include_str!("../ui/engine.js"),
                "\n",
                include_str!("../ui/app.js")
            ),
        );
    let web = wry::WebViewBuilder::new()
        .with_background_color((15, 17, 21, 255))
        .with_html(html)
        .with_navigation_handler(|s| s == "about:blank" || s.starts_with("data:text/html"))
        .with_ipc_handler(move |req| {
            let _ = proxy.send_event(req.into_body());
        })
        .build(&win)
        .unwrap();
    let mut sensors = unsafe { sensors::Sensors::new() };
    let mut next = Instant::now();
    let mut closing = None;
    let mut paused = false;
    event_loop.run(move|event,_,flow|{
 let send=|v:Value|{if !v.is_null(){let _=web.evaluate_script(&format!("window.receive?.({v})"));}};
 match event{
 Event::WindowEvent{event:WindowEvent::CloseRequested,..}=>{
 if closing.is_some(){*flow=ControlFlow::Exit;return}
 closing=Some(Instant::now()+Duration::from_millis(1500));
 let _=web.evaluate_script("try{apply()}finally{window.ipc.postMessage('finish')}");
 }
 Event::UserEvent(msg) if msg=="finish"&&closing.is_some()=>{*flow=ControlFlow::Exit;return}
 Event::UserEvent(msg)=>{
 let r=serde_json::from_str::<Value>(&msg).map_err(io::Error::other).and_then(handle);
 match r{Ok(v)=>send(v),Err(e)=>{let _=fs::write("EditorError.txt",e.to_string());send(json!({"op":"error"}))}}
 }
 Event::MainEventsCleared=>{
 let hidden=win.is_minimized();
 if hidden!=paused {
   paused=hidden;
   let _=web.set_visible(!hidden);
   let _=web.set_memory_usage_level(if hidden {MemoryUsageLevel::Low} else {MemoryUsageLevel::Normal});
   if !hidden { next=Instant::now(); }
 }
 if !paused && Instant::now()>=next {
 let d=unsafe{sensors.read()}; let t=d.time;
 let on=running();
 let ok=on&&fs::read_to_string("Estado.txt").is_ok_and(|s|s.starts_with("Connected"));
 send(json!({"op":"sample","connected":ok,"running":on,"values":[d.cpu,d.gpu,d.ram,d.ct,d.gt,d.mhz,d.vram,d.volume,d.temp,d.disk,(d.up*10.).round(),(d.down*10.).round(),format!("{:02}:{:02}",t.wHour,t.wMinute),format!("{:02}/{:02}/{:04}",t.wDay,t.wMonth,t.wYear),d.alternate_disk,d.drive_index()]}));
 next=Instant::now()+Duration::from_secs(1);
 }
 }
 _=>{}
 }
 *flow=match closing {
   Some(deadline) if Instant::now()>=deadline=>ControlFlow::Exit,
   Some(deadline)=>ControlFlow::WaitUntil(deadline),
   None if paused=>ControlFlow::Wait,
   None=>ControlFlow::WaitUntil(next)
 };
 });
}
