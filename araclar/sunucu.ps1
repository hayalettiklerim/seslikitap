# Sesli Kitaplık — yerel sunucu (Windows PowerShell 5.1 ve üstü, yönetici izni gerekmez)
# Baslat.bat bu dosyayı çalıştırır. Uygulamayı http://localhost:8765/ adresinde açar.
# Pencere açık kaldığı sürece uygulama çalışır.

$ErrorActionPreference = 'Stop'
$kok = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)
$kok = (Resolve-Path $kok).Path
$host.UI.RawUI.WindowTitle = 'Sesli Kitaplık'

function Calisiyor([int]$p) {
  try {
    $r = [System.Net.WebRequest]::Create("http://127.0.0.1:$p/index.html")
    $r.Method = 'HEAD'; $r.Timeout = 1500
    $y = $r.GetResponse(); $imza = $y.Headers['X-Sesli-Kitaplik']; $y.Close()
    return [bool]$imza
  } catch { return $false }
}

$port = 8765
$dinleyici = $null
for ($i = 0; $i -lt 20; $i++) {
  $p = $port + $i
  if (Calisiyor $p) { Start-Process "http://localhost:$p/"; Write-Host "Uygulama zaten açık: http://localhost:$p/"; Start-Sleep 2; exit }
  try {
    $dinleyici = New-Object System.Net.Sockets.TcpListener([System.Net.IPAddress]::Loopback, $p)
    $dinleyici.Start(); $port = $p; break
  } catch { $dinleyici = $null }
}
if (-not $dinleyici) { Write-Host 'Boş bir port bulunamadı.'; Read-Host 'Kapatmak için Enter'; exit 1 }

$isle = {
  param($istemci, $kok)
  $turler = @{
    '.html'='text/html; charset=utf-8'; '.js'='text/javascript; charset=utf-8'; '.mjs'='text/javascript; charset=utf-8';
    '.css'='text/css; charset=utf-8'; '.json'='application/json; charset=utf-8'; '.webmanifest'='application/manifest+json';
    '.wasm'='application/wasm'; '.onnx'='application/octet-stream'; '.png'='image/png'; '.svg'='image/svg+xml';
    '.woff2'='font/woff2'; '.txt'='text/plain; charset=utf-8'; '.md'='text/plain; charset=utf-8'; '.py'='text/plain; charset=utf-8';
    '.mp3'='audio/mpeg'; '.m4a'='audio/mp4'; '.aac'='audio/aac'; '.ogg'='audio/ogg'; '.oga'='audio/ogg'; '.opus'='audio/ogg';
    '.wav'='audio/wav'; '.flac'='audio/flac'; '.webm'='audio/webm'; '.mp4'='video/mp4'; '.ico'='image/x-icon'
  }
  try {
    $istemci.ReceiveTimeout = 15000; $istemci.SendTimeout = 60000
    $akis = $istemci.GetStream()
    # istek başlığını oku
    $tampon = New-Object byte[] 16384; $okunan = 0
    while ($true) {
      $n = $akis.Read($tampon, $okunan, $tampon.Length - $okunan)
      if ($n -le 0) { return }
      $okunan += $n
      $metin = [System.Text.Encoding]::ASCII.GetString($tampon, 0, $okunan)
      if ($metin.Contains("`r`n`r`n") -or $okunan -ge $tampon.Length) { break }
    }
    $satirlar = $metin.Split("`n")
    $ilk = $satirlar[0].Trim().Split(' ')
    $yontem = $ilk[0]; $hedef = $ilk[1]
    $aralik = $null
    foreach ($s in $satirlar) { if ($s -match '^Range:\s*bytes=(\d*)-(\d*)') { $aralik = $matches } }

    $yol = [System.Uri]::UnescapeDataString(($hedef.Split('?')[0]).Split('#')[0])
    if ($yol.EndsWith('/')) { $yol += 'index.html' }
    $tam = [System.IO.Path]::GetFullPath([System.IO.Path]::Combine($kok, $yol.TrimStart('/').Replace('/', [System.IO.Path]::DirectorySeparatorChar)))
    $ortak = "Cross-Origin-Opener-Policy: same-origin`r`nCross-Origin-Embedder-Policy: require-corp`r`nCross-Origin-Resource-Policy: cross-origin`r`nX-Sesli-Kitaplik: 1`r`nCache-Control: no-cache`r`nConnection: close`r`n"

    if (($yontem -ne 'GET' -and $yontem -ne 'HEAD') -or -not $tam.StartsWith($kok, [System.StringComparison]::OrdinalIgnoreCase) -or -not [System.IO.File]::Exists($tam)) {
      $govde = [System.Text.Encoding]::UTF8.GetBytes('Bulunamadı')
      $b = [System.Text.Encoding]::ASCII.GetBytes("HTTP/1.1 404 Not Found`r`nContent-Type: text/plain; charset=utf-8`r`nContent-Length: $($govde.Length)`r`n$ortak`r`n")
      $akis.Write($b, 0, $b.Length); if ($yontem -ne 'HEAD') { $akis.Write($govde, 0, $govde.Length) }
      return
    }

    $uz = [System.IO.Path]::GetExtension($tam).ToLowerInvariant()
    $tur = $turler[$uz]; if (-not $tur) { $tur = 'application/octet-stream' }
    $dosya = [System.IO.File]::Open($tam, 'Open', 'Read', 'ReadWrite')
    try {
      $boy = $dosya.Length; $bas = 0; $son = $boy - 1; $durum = '200 OK'; $ek = ''
      if ($aralik -and $boy -gt 0) {
        if ($aralik[1] -ne '') { $bas = [int64]$aralik[1]; if ($aralik[2] -ne '') { $son = [Math]::Min([int64]$aralik[2], $boy - 1) } }
        elseif ($aralik[2] -ne '') { $bas = [Math]::Max(0, $boy - [int64]$aralik[2]) }
        $durum = '206 Partial Content'; $ek = "Content-Range: bytes $bas-$son/$boy`r`n"
      }
      $uzunluk = [Math]::Max(0, $son - $bas + 1)
      $b = [System.Text.Encoding]::ASCII.GetBytes("HTTP/1.1 $durum`r`nContent-Type: $tur`r`nContent-Length: $uzunluk`r`nAccept-Ranges: bytes`r`n$ek$ortak`r`n")
      $akis.Write($b, 0, $b.Length)
      if ($yontem -eq 'GET' -and $uzunluk -gt 0) {
        [void]$dosya.Seek($bas, 'Begin')
        $parca = New-Object byte[] 262144; $kalan = $uzunluk
        while ($kalan -gt 0) {
          $n = $dosya.Read($parca, 0, [int][Math]::Min($parca.Length, $kalan))
          if ($n -le 0) { break }
          $akis.Write($parca, 0, $n); $kalan -= $n
        }
      }
    } finally { $dosya.Close() }
  } catch {
  } finally {
    try { $istemci.Close() } catch {}
  }
}

$havuz = [RunspaceFactory]::CreateRunspacePool(1, 12)
$havuz.Open()
$isler = New-Object System.Collections.ArrayList

$adres = "http://localhost:$port/"
Write-Host ''
Write-Host '  Sesli Kitaplık çalışıyor' -ForegroundColor Green
Write-Host "  Adres: $adres"
Write-Host '  Bu pencereyi KAPATMAYIN; kapatınca uygulama durur.'
Write-Host ''
try { Start-Process $adres } catch { Write-Host "  Tarayıcıda şu adresi açın: $adres" }

while ($true) {
  $istemci = $dinleyici.AcceptTcpClient()
  $ps = [PowerShell]::Create()
  $ps.RunspacePool = $havuz
  [void]$ps.AddScript($isle).AddArgument($istemci).AddArgument($kok)
  [void]$isler.Add(@{ ps = $ps; is = $ps.BeginInvoke() })
  # biten işleri temizle
  for ($j = $isler.Count - 1; $j -ge 0; $j--) {
    $x = $isler[$j]
    if ($x.is.IsCompleted) { try { $x.ps.EndInvoke($x.is) } catch {}; $x.ps.Dispose(); $isler.RemoveAt($j) }
  }
}
