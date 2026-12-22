# Erlik vs Ülgen kaldırma
$dest = Join-Path $env:LOCALAPPDATA 'Programs\ErlikVsUlgen'
$kayit = Join-Path $env:LOCALAPPDATA 'ErlikVsUlgen'
Write-Host ''
Write-Host '  ERLİK vs ÜLGEN · kaldırma' -ForegroundColor Yellow
Write-Host ''
$c = Read-Host '  Oyun bilgisayardan kaldırılsın mı? (E/H)'
if ($c -notmatch '^[EeYy]') { exit }
foreach ($k in @([Environment]::GetFolderPath('Desktop'), [Environment]::GetFolderPath('Programs'))) {
  $l = Join-Path $k 'Erlik vs Ülgen.lnk'; if (Test-Path $l) { Remove-Item $l -Force }
}
$s = Read-Host '  İlerlemen, başarımların ve ayarların da silinsin mi? (E/H)  (H dersen yeniden kurduğunda kaldığın yerden devam edersin)'
if ($s -match '^[EeYy]') { if (Test-Path $kayit) { Remove-Item $kayit -Recurse -Force -ErrorAction SilentlyContinue } }
# oyun klasörü bu betik kapandıktan sonra silinir
Start-Process -WindowStyle Hidden -FilePath 'cmd.exe' -ArgumentList ('/c timeout /t 2 /nobreak >nul & rmdir /s /q "' + $dest + '"')
Write-Host ''
Write-Host '  Erlik vs Ülgen kaldırıldı.' -ForegroundColor Green
Start-Sleep -Seconds 2
