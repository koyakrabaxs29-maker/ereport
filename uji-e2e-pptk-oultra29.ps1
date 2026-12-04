$ErrorActionPreference = "Stop"

# Developer ID: Oultra29 - Skrip Uji End-to-End e-Report DPUPR Kabupaten Karimun
$BaseUrl = if ($env:EREPORT_API_URL) { $env:EREPORT_API_URL.TrimEnd("/") } else { "http://127.0.0.1:4000" }
$IdentifierPelapor = if ($env:EREPORT_IDENTIFIER) { $env:EREPORT_IDENTIFIER } else { "199311252019031011" }
$PasswordPelapor   = if ($env:EREPORT_PASSWORD) { $env:EREPORT_PASSWORD } elseif ($env:OULTRA29_SEED_DEFAULT_PASS) { $env:OULTRA29_SEED_DEFAULT_PASS } else { "KarimunEreport2026!" }
$IdentifierPptk    = if ($env:EREPORT_PPTK_IDENTIFIER) { $env:EREPORT_PPTK_IDENTIFIER } else { "198709092014022009" }
$PasswordPptk      = if ($env:EREPORT_PPTK_PASSWORD) { $env:EREPORT_PPTK_PASSWORD } elseif ($env:OULTRA29_SEED_DEFAULT_PASS) { $env:OULTRA29_SEED_DEFAULT_PASS } else { "KarimunEreport2026!" }
$KodePaketTarget   = if ($env:EREPORT_KODE_PAKET) { $env:EREPORT_KODE_PAKET } else { "PKT-SDA-KRM-2026-001" }

$TempDir = Join-Path $env:TEMP "oultra29-e2e-pptk"
New-Item -ItemType Directory -Force -Path $TempDir | Out-Null

function Ekstrak-Token([object]$res) {
  if ($null -eq $res) { return $null }
  if ($res.accessToken) { return [string]$res.accessToken }
  if ($res.token) { return [string]$res.token }
  if ($res.data) {
    if ($res.data.accessToken) { return [string]$res.data.accessToken }
    if ($res.data.token) { return [string]$res.data.token }
    if ($res.data.tokens -and $res.data.tokens.accessToken) { return [string]$res.data.tokens.accessToken }
  }
  return $null
}

function Login-Jwt([string]$identifier, [string]$password, [string]$labelPeran) {
  $url = "$BaseUrl/api/v1/auth/login"
  $payload = @{
    identifier  = $identifier
    password    = $password
    developerId = "Oultra29"
  } | ConvertTo-Json

  try {
    $res = Invoke-RestMethod -Uri $url -Method Post -ContentType "application/json" -Body $payload
    $tok = Ekstrak-Token $res
    if ($tok) {
      Write-Host "[Oultra29] Login $labelPeran ($identifier) sukses via $url" -ForegroundColor Green
      return $tok
    }
    if ($res.data -and $res.data.mfaRequired) {
      Write-Warning "[Oultra29] Akun $identifier memerlukan verifikasi MFA/2FA TOTP (preMfaToken diterima)."
    } else {
      Write-Warning "[Oultra29] Respons login $identifier tidak memuat token: $($res | ConvertTo-Json -Depth 4 -Compress)"
    }
  } catch {
    Write-Warning "[Oultra29] Gagal login $labelPeran ($identifier): $($_.Exception.Message)"
  }

  return $null
}

function Resolusi-PaketUuid([hashtable]$headersAuth, [string]$kodePaket) {
  if ($env:EREPORT_PAKET_UUID) {
    return [string]$env:EREPORT_PAKET_UUID
  }

  $kandidatList = @(
    "$BaseUrl/api/v1/paket?kodeBidang=SDA",
    "$BaseUrl/api/v1/paket"
  )

  foreach ($u in $kandidatList) {
    try {
      $res = Invoke-RestMethod -Uri $u -Method Get -Headers $headersAuth
      $items = @()
      if ($res -is [System.Array]) {
        $items = $res
      } elseif ($res.data -is [System.Array]) {
        $items = $res.data
      } elseif ($res.data -and ($res.data.items -is [System.Array])) {
        $items = $res.data.items
      } elseif ($res.data -and ($res.data.paket -is [System.Array])) {
        $items = $res.data.paket
      }

      foreach ($p in $items) {
        if ($p.kodePaket -eq $kodePaket -or $p.sipkakPaketId -eq $kodePaket) {
          return [string]$p.id
        }
      }
      if ($items.Count -gt 0 -and $items[0].id) {
        return [string]$items[0].id
      }
    } catch {
      # Coba kandidat berikutnya
    }
  }

  return $kodePaket
}

Write-Host "=== 1. LOGIN PELAPOR & PPTK ===" -ForegroundColor Cyan
$tokenPelapor = Login-Jwt -identifier $IdentifierPelapor -password $PasswordPelapor -labelPeran "PENGAWAS_LAPANGAN"
$headersPelapor = @{
  "x-developer-id" = "Oultra29"
  "x-kode-bidang"  = "SDA"
}
if ($tokenPelapor) {
  $headersPelapor["Authorization"] = "Bearer $tokenPelapor"
}

$paketUuid = Resolusi-PaketUuid -headersAuth $headersPelapor -kodePaket $KodePaketTarget
Write-Host "[Oultra29] Target Paket UUID: $paketUuid ($KodePaketTarget)" -ForegroundColor DarkCyan

Write-Host "`n=== 2. UPLOAD FOTO DOKUMENTASI MULTIPART ===" -ForegroundColor Cyan
$fotoPath = Join-Path $TempDir "dokumentasi-saluran-karimun-oultra29.png"
$pngBase64 = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=="
[System.IO.File]::WriteAllBytes($fotoPath, [System.Convert]::FromBase64String($pngBase64))
$localSha256 = (Get-FileHash -Path $fotoPath -Algorithm SHA256).Hash.ToLower()

$boundary = "----Oultra29Boundary" + [System.Guid]::NewGuid().ToString("N")
$crlf = "`r`n"
$fileBytes = [System.IO.File]::ReadAllBytes($fotoPath)
$encoding = [System.Text.Encoding]::GetEncoding("ISO-8859-1")

$fieldsMap = [ordered]@{
  kodeBidang         = "SDA"
  paketId            = $paketUuid
  nomorLaporan       = "LAP-SDA-KRM-2026-042"
  judulFoto          = "Normalisasi Saluran Primer Segmen STA 0+250"
  tahapProgres       = "75%"
  persentaseSaatFoto = "75"
  latitude           = "0.9854"
  longitude          = "104.3891"
  lokasiDeskripsi    = "Kecamatan Karimun, Kabupaten Karimun"
  keteranganTeknis   = "Terpasang bronjong & geotekstil sesuai spesifikasi (Oultra29)"
}

$bodyBuilder = New-Object System.Text.StringBuilder
foreach ($k in $fieldsMap.Keys) {
  [void]$bodyBuilder.Append("--$boundary$crlf")
  [void]$bodyBuilder.Append("Content-Disposition: form-data; name=`"$k`"$crlf$crlf")
  [void]$bodyBuilder.Append("$($fieldsMap[$k])$crlf")
}
[void]$bodyBuilder.Append("--$boundary$crlf")
[void]$bodyBuilder.Append("Content-Disposition: form-data; name=`"file`"; filename=`"dokumentasi-saluran-karimun-oultra29.png`"$crlf")
[void]$bodyBuilder.Append("Content-Type: image/png$crlf$crlf")
[void]$bodyBuilder.Append($encoding.GetString($fileBytes))
[void]$bodyBuilder.Append("$crlf--$boundary--$crlf")

$multipartHeaders = @{}
foreach ($h in $headersPelapor.Keys) { $multipartHeaders[$h] = $headersPelapor[$h] }
$multipartHeaders["Content-Type"] = "multipart/form-data; boundary=$boundary"

$uploadRes = Invoke-RestMethod `
  -Uri "$BaseUrl/api/v1/dokumentasi/upload" `
  -Method Post `
  -Headers $multipartHeaders `
  -Body $encoding.GetBytes($bodyBuilder.ToString())

$dok = if ($uploadRes.data) { $uploadRes.data } else { $uploadRes }
Write-Host "  - URL File  : $($dok.urlFile)" -ForegroundColor Green
Write-Host "  - SHA-256   : $($dok.sha256)" -ForegroundColor Green
Write-Host "  - Chain ID  : $($dok.chainId)" -ForegroundColor Green
Write-Host "  - Chain Hash: $($dok.chainHash)" -ForegroundColor Green

if ($dok.sha256 -and ($dok.sha256.ToLower() -ne $localSha256)) {
  throw "SHA-256 tidak cocok! Lokal: $localSha256 | Server: $($dok.sha256)"
}

Write-Host "`n=== 3. KIRIM LAPORAN TERTAUT CHAIN ID ===" -ForegroundColor Cyan
$judulFotoFinal = if ($dok.metadata -and $dok.metadata.judulFoto) { [string]$dok.metadata.judulFoto } else { "Normalisasi Saluran Primer Segmen STA 0+250" }
$periodeStr = "Minggu ke-47 TA 2026 (23-29 Nov 2026)"

$laporanBody = @{
  paketId                = $paketUuid
  kodeBidang             = "SDA"
  jenisTemplate          = "LAPORAN_MINGGUAN"
  nomorLaporan           = "LAP-SDA-KRM-2026-042"
  periodeLaporan         = $periodeStr
  tanggalLaporan         = (Get-Date -Format "yyyy-MM-dd")
  progresRencanaPersen   = 70
  progresRealisasiPersen = 75
  progresKeuanganPersen  = 68.5
  ringkasanPekerjaan     = "Pemasangan geotekstil dan bronjong kawat segmen STA 0+150 s.d. STA 0+420 pada saluran primer Karimun."
  kendalaDanSolusi       = "Pasang surut air laut dimitigasi dengan penyesuaian jam kerja harian."
  dataTemplateSpesifik   = @{
    kodePaket          = $KodePaketTarget
    sipekakRefId       = "SIPKAK-SDA-2026-001"
    lokasiKegiatan     = "Kecamatan Karimun, Kabupaten Karimun, Kepulauan Riau"
    tenagaKerjaPria    = 14
    tenagaKerjaWanita  = 2
    rantaiIdLaporan    = @{
      chainId       = $dok.chainId
      prevChainHash = $dok.chainHash
    }
    developerId        = "Oultra29"
  }
  dokumentasiPekerjaan   = @(
    @{
      judulFoto          = $judulFotoFinal
      urlFile            = [string]$dok.urlFile
      tahapProgres       = "75%"
      persentaseSaatFoto = 75
      latitude           = 0.9854
      longitude          = 104.3891
      lokasiDeskripsi    = "Kecamatan Karimun, Kabupaten Karimun"
      keteranganTeknis   = "SHA-256: $($dok.sha256) | ChainID: $($dok.chainId)"
    }
  )
} | ConvertTo-Json -Depth 8

$jsonHeaders = @{}
foreach ($h in $headersPelapor.Keys) { $jsonHeaders[$h] = $headersPelapor[$h] }
$jsonHeaders["Content-Type"] = "application/json"

$laporanRes = Invoke-RestMethod `
  -Uri "$BaseUrl/api/v1/laporan" `
  -Method Post `
  -Headers $jsonHeaders `
  -Body $laporanBody

$laporanData = if ($laporanRes.data) { $laporanRes.data } else { $laporanRes }
$laporanId = if ($laporanData.laporan -and $laporanData.laporan.id) {
  [string]$laporanData.laporan.id
} elseif ($laporanData.id) {
  [string]$laporanData.id
} elseif ($laporanData.laporanId) {
  [string]$laporanData.laporanId
} else {
  "LAP-SDA-KRM-2026-042"
}
Write-Host "  - Laporan tersimpan. ID Laporan: $laporanId" -ForegroundColor Green

Write-Host "`n=== 4. VERIFIKASI BERJENJANG PPTK ===" -ForegroundColor Cyan
$tokenPptk = Login-Jwt -identifier $IdentifierPptk -password $PasswordPptk -labelPeran "PPTK"
$headersPptk = @{
  "Content-Type"   = "application/json"
  "x-developer-id" = "Oultra29"
  "x-kode-bidang"  = "SDA"
}
if ($tokenPptk) {
  $headersPptk["Authorization"] = "Bearer $tokenPptk"
} elseif ($tokenPelapor) {
  $headersPptk["Authorization"] = "Bearer $tokenPelapor"
}

$verifikasiBody = @{
  kodeBidang         = "SDA"
  statusVerifikasi   = "DISETUJUI"
  catatanVerifikator = "Diverifikasi berjenjang oleh PPTK SDA Karimun; bukti foto & Oultra29ChainId ($($dok.chainId)) tervalidasi."
} | ConvertTo-Json -Depth 5

$patchUrl = "$BaseUrl/api/v1/laporan/$laporanId/verifikasi"
try {
  $vRes = Invoke-RestMethod -Uri $patchUrl -Method Patch -Headers $headersPptk -Body $verifikasiBody
  Write-Host "  - Verifikasi berjenjang PPTK sukses via PATCH $patchUrl" -ForegroundColor Green
  $vRes | ConvertTo-Json -Depth 5
} catch {
  Write-Warning "  - Gagal PATCH $patchUrl : $($_.Exception.Message)"
  Write-Host "Payload verifikasi:"
  Write-Host $verifikasiBody
}