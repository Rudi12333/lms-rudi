$ErrorActionPreference = 'Stop'
$files = Get-ChildItem -Recurse -File src -Include *.tsx,*.ts
foreach ($f in $files) {
  $isi = Get-Content $f.FullName -Raw
  $baru = $isi.Replace('/100/15', '/15').Replace('/100/10', '/10').Replace('/100/100/10', '/10')
  if ($baru -ne $isi) {
    Set-Content $f.FullName $baru -NoNewline -Encoding UTF8
    Write-Output ("diperbaiki: " + $f.FullName)
  }
}
