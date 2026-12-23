# Run from this checkout with the signed-in Supabase CLI. No secrets on disk.
param([string]$VerifyFile,[switch]$Weekly)
$ErrorActionPreference="Stop"
Add-Type -AssemblyName System.Security
function Read-VeerSnapshot([string]$Path) {
  $bytes = [Security.Cryptography.ProtectedData]::Unprotect([IO.File]::ReadAllBytes($Path),$null,[Security.Cryptography.DataProtectionScope]::CurrentUser)
  $json = [Text.Encoding]::UTF8.GetString($bytes)
  $data = @($json | ConvertFrom-Json)
  if ($data.Count -ne 1 -or !$data[0].state.version -or $null -eq $data[0].state.brands -or $null -eq $data[0].state.items -or $null -eq $data[0].messages -or $null -eq $data[0].pictures) { throw 'Incomplete export' }
  foreach ($pic in $data[0].pictures) { if (![Convert]::FromBase64String($pic.body).Length) { throw 'Empty picture' } }
  Write-Host "Verified catalogue v$($data[0].state.version), $($data[0].state.brands.Count) brands, $($data[0].state.items.Count) models, $($data[0].messages.Count) enquiries, $($data[0].pictures.Count) pictures."
  return $json
}
if($VerifyFile){ $null=Read-VeerSnapshot $VerifyFile; return }
$dir=Join-Path $env:LOCALAPPDATA 'VeerTraders/Backups'
[void][IO.Directory]::CreateDirectory($dir)
$prefix=if($Weekly){'weekly-'}else{'shop-'}
$path=Join-Path $dir ($prefix+(Get-Date -Format 'yyyyMMdd-HHmmss-fff')+".dpapi")
$query="select state,coalesce((select jsonb_agg(jsonb_build_object('id',id,'body',encode(body,'base64'))) from veer_private.pictures),'[]'::jsonb) pictures,coalesce((select jsonb_agg(to_jsonb(m)) from veer_private.contact_messages m),'[]'::jsonb) messages from veer_private.catalogue where singleton"
$raw=& "$PSScriptRoot/../node_modules/.bin/supabase.cmd" db query --remote=keqnipwnkhmawifsmhbz --agent no --read-only -o json $query
if($LASTEXITCODE -ne 0){throw 'Supabase export failed'}
$json=$raw -join [Environment]::NewLine
$cipher=[Security.Cryptography.ProtectedData]::Protect([Text.Encoding]::UTF8.GetBytes($json),$null,[Security.Cryptography.DataProtectionScope]::CurrentUser)
[IO.File]::WriteAllBytes($path,$cipher)
if((Read-VeerSnapshot $path) -cne $json){throw 'Backup verification failed'}
Write-Host "Encrypted backup verified at $path"
if($Weekly) {
  $root=(Resolve-Path -LiteralPath $dir).Path
  $expired=Get-ChildItem -LiteralPath $root -File | Where-Object { $_.Name -match '^weekly-\d{8}-\d{6}-\d{3}\.dpapi$' } | Sort-Object Name -Descending | Select-Object -Skip 8
  foreach($file in $expired) {
    if($file.DirectoryName -ne $root -or $file.LinkType){throw 'Unexpected backup path'}
    Remove-Item -LiteralPath $file.FullName
  }
}
