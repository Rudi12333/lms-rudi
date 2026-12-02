$files = Get-ChildItem src -Recurse -Include *.tsx,*.ts
$map = @{
  'rose-500'  = 'coral-500'
  'rose-300'  = 'coral-300'
  'amber-500' = 'sand-500'
  'amber-300' = 'sand-300'
  'amber-200' = 'sand-200'
  'amber-800' = 'sand-200'
  'amber-700' = 'sand-200'
  'emerald-500' = 'teal-500'
  'emerald-300' = 'teal-200'
  'emerald-200' = 'teal-200'
  'violet-500'  = 'teal-500'
  'violet-300'  = 'teal-200'
  'slate-300' = 'teal-200'
  'slate-200' = 'teal-100'
}
foreach ($f in $files) {
  $c = Get-Content $f.FullName -Raw -Encoding UTF8
  $orig = $c
  foreach ($k in $map.Keys) { $c = $c -replace $k, $map[$k] }
  if ($c -ne $orig) {
    Set-Content $f.FullName $c -Encoding UTF8 -NoNewline
    Write-Output ("updated " + $f.FullName)
  }
}
