// SPDX-License-Identifier: GPL-3.0-or-later
use std::sync::atomic::{AtomicBool, AtomicU32, Ordering};
use windows::{
    core::*,
    Win32::{
        Foundation::*,
        System::LibraryLoader::GetModuleHandleW,
        UI::{Shell::*, WindowsAndMessaging::*},
    },
};
pub static EXIT: AtomicBool = AtomicBool::new(false);
pub static POWER: AtomicU32 = AtomicU32::new(0);
pub const SUSPEND: u32 = 1;
pub const RESUME: u32 = 2;
pub const REPAIR: u32 = 3;
static TASK: AtomicU32 = AtomicU32::new(0);
const MSG_ICON: u32 = WM_APP + 19;
fn edit() {
    let _ = std::process::Command::new(r".\PryvoxDeckStudio.exe").spawn();
}
unsafe fn notify(hwnd: HWND, action: NOTIFY_ICON_MESSAGE) {
    let mut data = NOTIFYICONDATAW::default();
    data.cbSize = std::mem::size_of_val(&data) as _;
    data.hWnd = hwnd;
    data.uID = 1;
    data.uFlags = NIF_ICON | NIF_TIP | NIF_MESSAGE;
    data.uCallbackMessage = MSG_ICON;
    if action == NIM_ADD {
        data.hIcon = CreateIconFromResourceEx(
            include_bytes!("../assets/mark.dib"),
            true,
            0x30000,
            32,
            32,
            LR_DEFAULTCOLOR,
        )
        .unwrap_or_else(|_| LoadIconW(None, IDI_APPLICATION).unwrap_or_default());
        for (a, b) in data
            .szTip
            .iter_mut()
            .zip("Pryvox Deck  •  3.5″".encode_utf16())
        {
            *a = b
        }
    }
    // Shell notifications are rare. Keep the library only during the call.
    use windows::Win32::System::LibraryLoader::{
        GetProcAddress, LoadLibraryExW, LOAD_LIBRARY_SEARCH_SYSTEM32,
    };
    if let Ok(shell) = LoadLibraryExW(w!("shell32.dll"), None, LOAD_LIBRARY_SEARCH_SYSTEM32) {
        if let Some(proc) = GetProcAddress(shell, s!("Shell_NotifyIconW")) {
            // Win32 Shell_NotifyIconW(DWORD, PNOTIFYICONDATAW) -> BOOL.
            type Notify = unsafe extern "system" fn(u32, *const NOTIFYICONDATAW) -> BOOL;
            let call: Notify = std::mem::transmute(proc);
            let _ = call(action.0, &data);
        }
        let _ = FreeLibrary(shell);
    }
    if !data.hIcon.is_invalid() {
        let _ = DestroyIcon(data.hIcon);
    }
}
unsafe extern "system" fn proc(hwnd: HWND, msg: u32, wp: WPARAM, lp: LPARAM) -> LRESULT {
    if msg == TASK.load(Ordering::Relaxed) && msg != 0 {
        notify(hwnd, NIM_ADD);
        return LRESULT(0);
    }
    match msg {
        WM_POWERBROADCAST if wp.0 == 4 => {
            POWER.store(SUSPEND, Ordering::Release);
            LRESULT(1)
        }
        WM_POWERBROADCAST if matches!(wp.0, 18 | 6 | 7) => {
            POWER.store(RESUME, Ordering::Release);
            LRESULT(1)
        }
        MSG_ICON => {
            match lp.0 as u32 {
                WM_LBUTTONDBLCLK => edit(),
                WM_RBUTTONUP => {
                    if let Ok(menu) = CreatePopupMenu() {
                        let lang = std::fs::read_to_string("Idioma.txt")
                            .unwrap_or_else(|_| "en".to_owned());
                        let (open, quit) = match lang.trim() {
                            "en" => ("Open editor", "Quit monitor"),
                            "fr" => ("Ouvrir l’éditeur", "Quitter le moniteur"),
                            "zh" => ("打开编辑器", "退出监视器"),
                            "hi" => ("संपादक खोलें", "मॉनिटर बंद करें"),
                            "ar" => ("فتح المحرر", "إغلاق المراقب"),
                            _ => ("Abrir editor", "Cerrar monitor"),
                        };
                        let _ = AppendMenuW(menu, MF_STRING, 1, &HSTRING::from(open));
                        let repair = match lang.trim() {
                            "en" => "Restart USB display",
                            "fr" => "Redémarrer l’écran USB",
                            "zh" => "重启 USB 显示屏",
                            "hi" => "USB स्क्रीन रीस्टार्ट करें",
                            "ar" => "إعادة تشغيل شاشة USB",
                            _ => "Reiniciar pantalla USB",
                        };
                        let _ = AppendMenuW(menu, MF_STRING, 3, &HSTRING::from(repair));
                        let _ = AppendMenuW(menu, MF_SEPARATOR, 0, PCWSTR::null());
                        let _ = AppendMenuW(menu, MF_STRING, 2, &HSTRING::from(quit));
                        let mut pt = POINT::default();
                        let _ = GetCursorPos(&mut pt);
                        let _ = SetForegroundWindow(hwnd);
                        let pick = TrackPopupMenu(
                            menu,
                            TPM_RETURNCMD | TPM_RIGHTBUTTON,
                            pt.x,
                            pt.y,
                            0,
                            hwnd,
                            None,
                        )
                        .0;
                        let _ = DestroyMenu(menu);
                        if pick == 1 {
                            edit()
                        } else if pick == 3 {
                            POWER.store(REPAIR, Ordering::Release)
                        } else if pick == 2 {
                            EXIT.store(true, Ordering::Relaxed)
                        }
                    }
                }
                _ => (),
            }
            LRESULT(0)
        }
        WM_CLOSE => {
            EXIT.store(true, Ordering::Relaxed);
            LRESULT(0)
        }
        _ => DefWindowProcW(hwnd, msg, wp, lp),
    }
}
pub unsafe fn start() -> Result<HWND> {
    let class = w!("PryvoxDeckTray");
    let h = HINSTANCE(GetModuleHandleW(None)?.0);
    TASK.store(
        RegisterWindowMessageW(w!("TaskbarCreated")),
        Ordering::Relaxed,
    );
    let wc = WNDCLASSW {
        hInstance: h,
        lpszClassName: class,
        lpfnWndProc: Some(proc),
        ..Default::default()
    };
    RegisterClassW(&wc);
    let win = CreateWindowExW(
        WS_EX_TOOLWINDOW,
        class,
        w!("Pryvox Deck"),
        WS_POPUP,
        0,
        0,
        0,
        0,
        None,
        None,
        h,
        None,
    )?;
    notify(win, NIM_ADD);
    Ok(win)
}
pub unsafe fn wait(ms: u32) {
    let _ = MsgWaitForMultipleObjects(None, false, ms, QS_ALLINPUT);
    let mut m = MSG::default();
    while PeekMessageW(&mut m, None, 0, 0, PM_REMOVE).as_bool() {
        let _ = TranslateMessage(&m);
        DispatchMessageW(&m);
    }
}
pub unsafe fn close(hwnd: HWND) {
    notify(hwnd, NIM_DELETE);
    let _ = DestroyWindow(hwnd);
}
