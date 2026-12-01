# Gera dist/request-copy-<versão>.zip com só os arquivos que a extensão usa.
$ErrorActionPreference = 'Stop'
$root = $PSScriptRoot
$version = (Get-Content "$root\manifest.json" -Raw | ConvertFrom-Json).version
$out = "$root\dist\request-copy-$version.zip"

New-Item -ItemType Directory -Force "$root\dist" | Out-Null
$files = Get-ChildItem $root -Exclude dist, assets, README.md, build.ps1, .gitignore, *.test.js
Compress-Archive -Path $files.FullName -DestinationPath $out -Force
Write-Host "Gerado: $out"
