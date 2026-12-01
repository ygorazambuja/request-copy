# Gera dist/request-copy-<versão>.zip com os arquivos que a extensão carrega.
$ErrorActionPreference = 'Stop'
$root = $PSScriptRoot
$version = (Get-Content "$root\manifest.json" -Raw | ConvertFrom-Json).version
$out = "$root\dist\request-copy-$version.zip"

# Allowlist: um arquivo novo usado pela extensão precisa entrar aqui.
$files = 'manifest.json', 'devtools.html', 'devtools.js', 'panel.html', 'panel.js', 'format.js' | ForEach-Object { Join-Path $root $_ }

New-Item -ItemType Directory -Force "$root\dist" | Out-Null
Compress-Archive -Path $files -DestinationPath $out -Force
Write-Host "Gerado: $out"
