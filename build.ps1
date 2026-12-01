# Gera dist/request-copy-<versão>.zip com os arquivos que a extensão carrega.
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.IO.Compression.FileSystem
$root = $PSScriptRoot
$version = (Get-Content "$root\manifest.json" -Raw | ConvertFrom-Json).version
$out = Join-Path $root "dist/request-copy-$version.zip"

New-Item -ItemType Directory -Force (Join-Path $root 'dist') | Out-Null
if (Test-Path $out) { Remove-Item $out }

# files.txt é a allowlist do zip (build.test.js confere que nada usado ficou de fora).
# ZipFile em vez de Compress-Archive: o do PowerShell 5.1 grava caminhos com "\", que quebram fora do Windows.
$zip = [IO.Compression.ZipFile]::Open($out, 'Create')
try {
  foreach ($entry in Get-Content (Join-Path $root 'files.txt') | Where-Object { $_ }) {
    $path = Join-Path $root $entry
    $items = if (Test-Path $path -PathType Container) { Get-ChildItem $path -Recurse -File } else { Get-Item $path }
    foreach ($f in $items) {
      $name = $f.FullName.Substring($root.Length + 1).Replace('\', '/')
      [IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip, $f.FullName, $name) | Out-Null
    }
  }
} finally { $zip.Dispose() }
Write-Host "Gerado: $out"
