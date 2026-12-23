# Monitor resource use

How much memory does the monitor keep in use once the editor is closed? The difference between the two observations was about 108 MiB.

| Process | Working set | CPU share | GPU share | CPU sample |
| --- | ---: | ---: | --- | ---: |
| Pryvox Deck | 16.20 MiB | 0.0085% | No matching engine | 61.16 s |
| TURZX UsbMonitor 2.2.1.0 | 124.56 MiB | 0.405% | Not recorded | About 28 s |

The figures cover each monitor process alone. Studio was closed. MSI Afterburner ran separately.

## What the numbers mean

**Memory.** The working set counts pages resident in physical memory, including shared pages. The Pryvox Deck figure is the mean of [61 samples](data/PryvoxDeck.csv). The TURZX figure is a single observation within a recorded range of 124.46 to 125.34 MiB. Only the summary survives from that earlier run. The difference works out to about 87% of the TURZX reading.

**CPU.** Pryvox Deck averaged 0.0085% of total CPU capacity. The gap was about 0.396 percentage points. Expressed relative to the earlier reading that is nearly 98%, but a few extra scheduling intervals can move that ratio considerably.

**GPU.** No GPU engine counters matched the Pryvox Deck process ID during sampling. The empty cells in the CSV indicate missing readings. We have no GPU measurement for TURZX. The GPU load shown on the panel describes the graphics card as a whole.

The sessions used different layouts, durations and background workloads. These observations came from the local installation before the English release changes. They cannot predict frame rates, input latency or power use.

## Repeat the measurement

Use PowerShell 7 on Windows. Allow each monitor to settle, close its editor and keep the brightness, layout complexity and background workload as similar as possible. Run each command separately while the corresponding program has the display to itself.

```powershell
.\tools\measure.ps1 -Name PryvoxDeck -Seconds 60
```

After exiting Pryvox Deck and starting UsbMonitor, run

```powershell
.\tools\measure.ps1 -Name UsbMonitor -Seconds 60
```

The script writes one CSV per process in the current directory. Pass an existing folder with `-OutputDirectory` to keep repeated runs separate. The Windows counter path `\GPU Engine(*)\Running Time` may need translation on localized systems. Each GPU sample reports the busiest matching engine across consecutive observations.

The archived CSV omits raw CPU times and system-wide engine counts. It uses English headings and decimal points. The original readings were recorded with decimal commas.
