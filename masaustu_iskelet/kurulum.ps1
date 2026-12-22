# Erlik vs Ülgen kurulumu: oyunu kullanıcı klasörüne kopyalar, masaüstü ve Başlat menüsü kısayolu oluşturur
$ErrorActionPreference = 'Stop'
try {
  $src  = Split-Path -Parent $MyInvocation.MyCommand.Path
  $dest = Join-Path $env:LOCALAPPDATA 'Programs\ErlikVsUlgen'
  Write-Host ''
  Write-Host '  ERLİK vs ÜLGEN · kurulum' -ForegroundColor Yellow
  Write-Host '  ------------------------'
  New-Item -ItemType Directory -Force -Path (Join-Path $dest 'oyun') | Out-Null
  Copy-Item -Path (Join-Path $src 'oyun\*') -Destination (Join-Path $dest 'oyun') -Recurse -Force
  foreach ($f in 'simge.ico','Oyna.vbs','Kaldir.bat','kaldir.ps1','BENIOKU.txt') { Copy-Item -Path (Join-Path $src $f) -Destination $dest -Force }
  Get-ChildItem -Path $dest -Recurse | Unblock-File -ErrorAction SilentlyContinue
  $ws = New-Object -ComObject WScript.Shell
  function New-Kisayol([string]$yol) {
    $l = $ws.CreateShortcut($yol)
    $l.TargetPath = Join-Path $env:WINDIR 'System32\wscript.exe'
    $l.Arguments = '"' + (Join-Path $dest 'Oyna.vbs') + '"'
    $l.WorkingDirectory = $dest
    $l.IconLocation = (Join-Path $dest 'simge.ico') + ',0'
    $l.Description = 'Erlik vs Ülgen · iyilik ile kötülüğün kadim savaşı'
    $l.Save()
  }
  $masaustu = [Environment]::GetFolderPath('Desktop')
  New-Kisayol (Join-Path $masaustu 'Erlik vs Ülgen.lnk')
  New-Kisayol (Join-Path ([Environment]::GetFolderPath('Programs')) 'Erlik vs Ülgen.lnk')
  Write-Host ''
  Write-Host '  Kurulum tamamlandı.' -ForegroundColor Green
  Write-Host '  Masaüstündeki "Erlik vs Ülgen" simgesine çift tıklayarak oynayabilirsin.'
  Write-Host ('  Oyun klasörü: ' + $dest)
  Write-Host ''
  $c = Read-Host '  Oyunu şimdi başlatmak ister misin? (E/H)'
  if ($c -match '^[EeYy]') { Start-Process -FilePath (Join-Path $env:WINDIR 'System32\wscript.exe') -ArgumentList ('"' + (Join-Path $dest 'Oyna.vbs') + '"') }
} catch {
  Write-Host ''
  Write-Host ('  Kurulum sırasında bir hata oluştu: ' + $_.Exception.Message) -ForegroundColor Red
  Read-Host '  Kapatmak için Enter'
}
