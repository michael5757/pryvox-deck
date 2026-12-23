# SPDX-License-Identifier: GPL-3.0-or-later
param([ValidateSet('PryvoxDeck','UsbMonitor')][string]$Name='PryvoxDeck',[ValidateRange(1,86400)][int]$Seconds=60,[string]$OutputDirectory='.')
$ErrorActionPreference='Stop'
$processes=@(Get-Process -Name $Name)
if($processes.Count -ne 1){throw 'Start exactly one instance of the selected program.'}
$processId=$processes[0].Id
$n=[Environment]::ProcessorCount
$ref=Get-Process -Id $processId
$cpu0=$ref.CPU
$timer=[Diagnostics.Stopwatch]::StartNew()
$startTime=$null
$samples=Get-Counter -Counter '\GPU Engine(*)\Running Time' -SampleInterval 1 -MaxSamples ($Seconds+1) | ForEach-Object {
 $s=Get-Process -Id $processId
 $t=$timer.Elapsed.TotalSeconds
 $engines=@($_.CounterSamples.Where({$_.InstanceName.StartsWith("pid_${processId}_")}))
 $max=$null
 $now=@{}
 foreach($gpu in $engines){
  $key=$gpu.InstanceName
  $now[$key]=$gpu.RawValue
  if($null -ne $startTime -and $last.ContainsKey($key)){
   $max=[Math]::Max([double]$max,($now[$key]-$last[$key])/1e5/($t-$prev))
  }
 }
 if($null -eq $startTime){$startTime=$t;$cpu0=$s.CPU}
 [pscustomobject]@{seconds=[Math]::Round(($t-$startTime),4);cpu_s=($s.CPU-$cpu0);ram_mib=$s.WorkingSet64/1MB;threads=$s.Threads.Count;system_engines=$_.CounterSamples.Count;process_engines=$engines.Count;gpu_max_pct=$max}
 $last=$now;$prev=$t
}
$samples | Select-Object seconds,cpu_s,ram_mib,threads,system_engines,process_engines,gpu_max_pct | Export-Csv -Encoding utf8 -Path (Join-Path $OutputDirectory "$Name.csv")
[pscustomobject]@{Process=$Name;CPU=100*$samples[-1].cpu_s/$samples[-1].seconds/$n;Ram=($samples|Measure-Object ram_mib -Average).Average;GPU=($samples|Measure-Object gpu_max_pct -Maximum).Maximum;Engines=($samples|Measure-Object process_engines -Maximum).Maximum;Duration=$samples[-1].seconds}
