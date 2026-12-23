param(
  [int]$Port = 8080,
  [switch]$NoBrowser
)

$RootDir = $PSScriptRoot
$MimeTypes = @{
  ".html"        = "text/html; charset=utf-8"
  ".js"          = "application/javascript; charset=utf-8"
  ".css"         = "text/css; charset=utf-8"
  ".json"        = "application/json; charset=utf-8"
  ".webmanifest" = "application/manifest+json; charset=utf-8"
  ".svg"         = "image/svg+xml"
  ".png"         = "image/png"
  ".ico"         = "image/x-icon"
}

# Find available port if default is busy
$listener = $null
for ($p = $Port; $p -lt ($Port + 20); $p++) {
  try {
    $l = [System.Net.Sockets.TcpListener]::new([System.Net.IPAddress]::Any, $p)
    $l.Start()
    $listener = $l
    $Port = $p
    break
  } catch {
    continue
  }
}

if (-not $listener) {
  Write-Error "Could not bind any port starting from $Port"
  exit 1
}

# Detect local Wi-Fi / LAN IPv4 address for mobile access
$lanIps = Get-NetIPAddress -AddressFamily IPv4 -ErrorAction SilentlyContinue |
  Where-Object {
    $_.IPAddress -notlike '127.*' -and
    $_.IPAddress -notlike '169.254.*' -and
    $_.InterfaceAlias -notlike '*Loopback*' -and
    $_.InterfaceAlias -notlike '*vEthernet*'
  } |
  Select-Object -ExpandProperty IPAddress

Write-Host ""
Write-Host "=====================================================" -ForegroundColor Cyan
Write-Host "  German Trainer App (PWA) is running!" -ForegroundColor Green
Write-Host "=====================================================" -ForegroundColor Cyan
Write-Host "  Laptop : http://localhost:$Port" -ForegroundColor White
foreach ($ip in $lanIps) {
  Write-Host "  Mobile : http://${ip}:$Port  (Same Wi-Fi)" -ForegroundColor Yellow
}
Write-Host "  Press Ctrl+C to stop." -ForegroundColor DarkGray
Write-Host "=====================================================" -ForegroundColor Cyan
Write-Host ""

if (-not $NoBrowser) {
  Start-Process "http://localhost:$Port"
}

try {
  while ($true) {
    $client = $listener.AcceptTcpClient()
    try {
      $stream = $client.GetStream()
      $stream.ReadTimeout = 5000
      $reader = New-Object System.IO.StreamReader($stream, [System.Text.Encoding]::ASCII, $false, 1024, $true)
      $requestLine = $reader.ReadLine()
      if ([string]::IsNullOrWhiteSpace($requestLine)) {
        $client.Close()
        continue
      }

      # Consume remaining headers
      while ($true) {
        $line = $reader.ReadLine()
        if ([string]::IsNullOrEmpty($line)) { break }
      }

      $parts = $requestLine.Split(' ')
      $rawPath = if ($parts.Length -ge 2) { $parts[1] } else { "/" }
      $cleanPath = ($rawPath -split '\?')[0]
      $cleanPath = [System.Uri]::UnescapeDataString($cleanPath)
      if ($cleanPath -eq "/" -or [string]::IsNullOrEmpty($cleanPath)) {
        $cleanPath = "/index.html"
      }

      $relPath = $cleanPath.TrimStart('/').Replace('/', '\')
      $fullPath = [System.IO.Path]::GetFullPath((Join-Path $RootDir $relPath))

      # Prevent directory traversal
      if (-not $fullPath.StartsWith($RootDir, [System.StringComparison]::OrdinalIgnoreCase)) {
        $body = [System.Text.Encoding]::UTF8.GetBytes("403 Forbidden")
        $header = "HTTP/1.1 403 Forbidden`r`nContent-Length: $($body.Length)`r`nConnection: close`r`n`r`n"
        $headerBytes = [System.Text.Encoding]::ASCII.GetBytes($header)
        $stream.Write($headerBytes, 0, $headerBytes.Length)
        $stream.Write($body, 0, $body.Length)
      } elseif (Test-Path -LiteralPath $fullPath -PathType Leaf) {
        $ext = [System.IO.Path]::GetExtension($fullPath).ToLowerInvariant()
        $mime = if ($MimeTypes.ContainsKey($ext)) { $MimeTypes[$ext] } else { "application/octet-stream" }
        $body = [System.IO.File]::ReadAllBytes($fullPath)
        $header = "HTTP/1.1 200 OK`r`nContent-Type: $mime`r`nContent-Length: $($body.Length)`r`nCache-Control: no-cache`r`nConnection: close`r`n`r`n"
        $headerBytes = [System.Text.Encoding]::ASCII.GetBytes($header)
        $stream.Write($headerBytes, 0, $headerBytes.Length)
        $stream.Write($body, 0, $body.Length)
      } else {
        $body = [System.Text.Encoding]::UTF8.GetBytes("404 Not Found")
        $header = "HTTP/1.1 404 Not Found`r`nContent-Type: text/plain; charset=utf-8`r`nContent-Length: $($body.Length)`r`nConnection: close`r`n`r`n"
        $headerBytes = [System.Text.Encoding]::ASCII.GetBytes($header)
        $stream.Write($headerBytes, 0, $headerBytes.Length)
        $stream.Write($body, 0, $body.Length)
      }
      $stream.Flush()
    } catch {
      # Ignore individual socket disconnects
    } finally {
      $client.Close()
    }
  }
} finally {
  $listener.Stop()
}
