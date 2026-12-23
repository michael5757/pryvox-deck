// SPDX-License-Identifier: GPL-3.0-or-later
use std::{mem::size_of, time::Instant};
use windows::{
    core::*,
    Win32::{
        Foundation::*,
        Media::Audio::{Endpoints::*, *},
        NetworkManagement::IpHelper::*,
        Storage::FileSystem::*,
        System::{Com::*, Ioctl::*, Memory::*, SystemInformation::*, IO::DeviceIoControl},
    },
};
pub struct Sensors {
    inputs: u16,
    com_started: bool,
    audio: Option<IMMDeviceEnumerator>,
    net: Option<(Instant, u64, u64)>,
    drive: i32,
    used: i32,
    alternate_used: i32,
    slot: Option<(u16, u16, u16, u16)>,
    tick: u32,
}
pub struct Data {
    pub cpu: i32,
    pub gpu: i32,
    pub ram: i32,
    pub ct: i32,
    pub gt: i32,
    pub mhz: i32,
    pub vram: i32,
    pub volume: i32,
    pub disk: i32,
    pub alternate_disk: i32,
    pub temp: i32,
    pub up: f64,
    pub down: f64,
    pub time: SYSTEMTIME,
}
// MSI Afterburner MAHM v2. Read the mapping only during a sample.
unsafe fn mahm() -> [i32; 6] {
    let mut out = [-1; 6];
    let Ok(h) = OpenFileMappingW(FILE_MAP_READ.0, false, w!("MAHMSharedMemory")) else {
        return out;
    };
    let view = MapViewOfFile(h, FILE_MAP_READ, 0, 0, 0);
    if !view.Value.is_null() {
        let p = view.Value as *const u8;
        let mut m = MEMORY_BASIC_INFORMATION::default();
        if VirtualQuery(
            Some(view.Value),
            &mut m,
            size_of::<MEMORY_BASIC_INFORMATION>(),
        ) > 0
            && m.RegionSize >= 32
        {
            let word = |i: usize| p.add(i).cast::<u32>().read_unaligned() as usize;
            let (base, n, stride) = (word(8), word(12), word(16));
            if word(0) == 0x4d41484d
                && word(4) >> 16 == 2
                && stride >= 1304
                && n <= 4096
                && base + n * stride <= m.RegionSize
            {
                let keys = [
                    "CPU usage",
                    "GPU usage",
                    "CPU temperature",
                    "GPU temperature",
                    "CPU clock",
                    "Memory usage",
                ];
                for j in 0..n {
                    let e = p.add(base + j * stride);
                    let name = std::slice::from_raw_parts(e, 64)
                        .split(|&x| x == 0)
                        .next()
                        .unwrap();
                    if let Some(k) = keys.iter().position(|s| s.as_bytes() == name) {
                        let value = e.add(1300).cast::<f32>().read_unaligned();
                        if (0.0..100000.0).contains(&value) {
                            out[k] = value.round() as i32;
                        }
                    }
                }
            }
        }
        let _ = UnmapViewOfFile(view);
    }
    let _ = CloseHandle(h);
    out
}
unsafe fn disk_temp() -> i32 {
    let Ok(h) = CreateFileW(
        w!("\\\\.\\C:"),
        0,
        FILE_SHARE_READ | FILE_SHARE_WRITE,
        None,
        OPEN_EXISTING,
        FILE_ATTRIBUTE_NORMAL,
        None,
    ) else {
        return -1;
    };
    let q = STORAGE_PROPERTY_QUERY {
        PropertyId: StorageDeviceTemperatureProperty,
        ..Default::default()
    };
    let mut buf = [0u32; 1024];
    let mut count = 0;
    let result = DeviceIoControl(
        h,
        IOCTL_STORAGE_QUERY_PROPERTY,
        Some(&q as *const _ as _),
        size_of::<STORAGE_PROPERTY_QUERY>() as u32,
        Some(buf.as_mut_ptr() as _),
        4096,
        Some(&mut count),
        None,
    );
    let _ = CloseHandle(h);
    if result.is_ok() && count >= size_of::<STORAGE_TEMPERATURE_DATA_DESCRIPTOR>() as u32 {
        let desc = &*(buf.as_ptr() as *const STORAGE_TEMPERATURE_DATA_DESCRIPTOR);
        let t = desc.TemperatureInfo[0].Temperature;
        if desc.InfoCount > 0 && (0..=120).contains(&t) {
            return t as i32;
        }
    }
    -1
}
impl Data {
    pub fn drive_index(&self) -> usize {
        (self.time.wSecond as usize / 5) % 3
    }
}
unsafe fn usage(root: PCWSTR) -> i32 {
    let (mut total, mut free) = (0, 0);
    if GetDiskFreeSpaceExW(root, None, Some(&mut total), Some(&mut free)).is_err()
        || total == 0
        || free > total
    {
        return -1;
    }
    ((total - free) as u128 * 100 / total as u128) as i32
}
impl Sensors {
    pub unsafe fn new() -> Self {
        Self::for_inputs(u16::MAX)
    }
    pub unsafe fn for_inputs(inputs: u16) -> Self {
        let mut sensors = Self {
            inputs: 0,
            com_started: false,
            audio: None,
            net: None,
            drive: -1,
            used: -1,
            alternate_used: -1,
            slot: None,
            tick: 0,
        };
        sensors.select(inputs);
        sensors
    }
    pub unsafe fn select(&mut self, inputs: u16) {
        if inputs == self.inputs {
            return;
        }
        self.inputs = inputs;
        self.slot = None;
        self.tick = 0;
        if !self.has(10) && !self.has(11) {
            self.net = None;
        }
        if !self.has(7) {
            self.audio = None;
        } else if self.audio.is_none() {
            if !self.com_started {
                self.com_started = CoInitializeEx(None, COINIT_MULTITHREADED).is_ok();
            }
            self.audio = CoCreateInstance(&MMDeviceEnumerator, None, CLSCTX_ALL).ok();
        }
    }
    fn has(&self, id: u8) -> bool {
        self.inputs & (1 << id) != 0
    }
    unsafe fn volume(&self) -> Option<i32> {
        let dev = self
            .audio
            .as_ref()?
            .GetDefaultAudioEndpoint(eRender, eMultimedia)
            .ok()?;
        let vol: IAudioEndpointVolume = dev.Activate(CLSCTX_ALL, None).ok()?;
        Some((vol.GetMasterVolumeLevelScalar().ok()? * 100.).round() as i32)
    }
    pub unsafe fn read(&mut self) -> Data {
        let [cpu, gpu, ct, gt, mhz, vram] = if [0, 1, 3, 4, 5, 6].iter().any(|&id| self.has(id)) {
            mahm()
        } else {
            [-1; 6]
        };
        let mut mem = MEMORYSTATUSEX::default();
        mem.dwLength = size_of::<MEMORYSTATUSEX>() as _;
        let ram = if self.has(2) && GlobalMemoryStatusEx(&mut mem).is_ok() {
            mem.dwMemoryLoad as i32
        } else {
            -1
        };
        let mut row = MIB_IF_ROW2::default();
        row.InterfaceIndex = 22;
        let (mut up, mut down) = (-1., -1.);
        if (self.has(10) || self.has(11)) && GetIfEntry2(&mut row) == NO_ERROR {
            let now = Instant::now();
            if let Some((t, o, i)) = self.net.replace((now, row.OutOctets, row.InOctets)) {
                let dt = (now - t).as_secs_f64() * 1048576.;
                up = row.OutOctets.saturating_sub(o) as f64 / dt;
                down = row.InOctets.saturating_sub(i) as f64 / dt;
            }
        }
        if self.has(8) && self.tick % 30 == 0 {
            self.drive = disk_temp();
        }
        let time = GetLocalTime();
        let slot = (time.wDay, time.wHour, time.wMinute, time.wSecond / 5);
        if (self.has(9) || self.has(14)) && self.slot != Some(slot) {
            if self.has(9) || slot.3 % 3 == 0 {
                self.used = usage(w!(r"C:\"));
            }
            self.alternate_used = if self.has(14) && slot.3 % 3 == 2 {
                usage(w!(r"F:\"))
            } else if self.has(14) && slot.3 % 3 == 1 {
                usage(w!(r"D:\"))
            } else {
                -1
            };
            self.slot = Some(slot);
        }
        self.tick = self.tick.wrapping_add(1);
        Data {
            cpu,
            gpu,
            ct,
            gt,
            mhz,
            vram,
            ram,
            volume: self.volume().unwrap_or(-1),
            disk: self.used,
            alternate_disk: self.alternate_used,
            temp: self.drive,
            up,
            down,
            time,
        }
    }
}

impl Drop for Sensors {
    fn drop(&mut self) {
        self.audio = None;
        if self.com_started {
            unsafe { CoUninitialize() };
        }
    }
}
