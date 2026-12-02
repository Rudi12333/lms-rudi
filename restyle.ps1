$ErrorActionPreference = 'Stop'
$files = Get-ChildItem -Recurse -File src\app,src\components,src\lib -Include *.tsx,*.ts |
  Where-Object { $_.FullName -notmatch 'node_modules' }

# Pasangan penggantian, diurutkan: token panjang/spesifik dulu supaya
# tidak saling menggerogoti (mis. slate-500 sebelum slate-50).
$pasangan = [ordered]@{
  'text-slate-900'                 = 'text-white'
  'text-slate-800'                 = 'text-white'
  'text-slate-700'                 = 'text-teal-100'
  'text-slate-600'                 = 'text-teal-200'
  'text-slate-500'                 = 'text-teal-300/80'
  'text-slate-400'                 = 'text-teal-300/70'
  'hover:text-slate-700'           = 'hover:text-white'
  'bg-slate-900'                   = 'bg-mid'
  'bg-slate-100'                   = 'bg-white/10'
  'bg-slate-50'                    = 'bg-white/5'
  'hover:bg-slate-100'             = 'hover:bg-white/10'
  'border-slate-300'               = 'border-white/15'
  'border-slate-200'               = 'border-white/10'
  'border-slate-100'               = 'border-white/10'
  'divide-slate-100'               = 'divide-white/10'
  'divide-slate-200'               = 'divide-white/10'
  'hover:bg-blue-50'               = 'hover:bg-brand/15'
  'bg-blue-50'                     = 'bg-brand/15'
  'hover:text-blue-700'            = 'hover:text-brand-pale'
  'text-blue-700'                  = 'text-brand-pale'
  'text-blue-600'                  = 'text-brand-light'
  'hover:text-blue-600'            = 'hover:text-brand-light'
  'focus:border-blue-500'          = 'focus:border-brand-light'
  'focus:ring-blue-100'            = 'focus:ring-brand/20'
  'bg-blue-600'                    = 'bg-brand'
  'hover:bg-blue-700'              = 'hover:bg-brand-light'
  'hover:border-blue-300'          = 'hover:border-brand-light/40'
  'bg-emerald-50'                  = 'bg-emerald-500/10'
  'hover:bg-emerald-50'            = 'hover:bg-emerald-500/10'
  'bg-emerald-100'                 = 'bg-emerald-500/15'
  'text-emerald-700'               = 'text-emerald-300'
  'text-emerald-600'               = 'text-emerald-300'
  'border-emerald-300'             = 'border-emerald-500/40'
  'bg-amber-50'                    = 'bg-amber-500/10'
  'bg-amber-100'                   = 'bg-amber-500/15'
  'text-amber-700'                 = 'text-amber-300'
  'text-amber-600'                 = 'text-amber-300'
  'border-amber-300'               = 'border-amber-500/40'
  'hover:bg-amber-50'              = 'hover:bg-amber-500/10'
  'bg-rose-50'                     = 'bg-rose-500/10'
  'hover:bg-rose-50'               = 'hover:bg-rose-500/10'
  'bg-rose-100'                    = 'bg-rose-500/15'
  'text-rose-700'                  = 'text-rose-300'
  'text-rose-600'                  = 'text-rose-300'
  'border-rose-300'                = 'border-rose-500/40'
  'border-rose-200'                = 'border-rose-500/30'
  'hover:border-rose-300'          = 'hover:border-rose-500/40'
  'bg-violet-100'                  = 'bg-violet-500/15'
  'text-violet-700'                = 'text-violet-300'
  'bg-purple-100'                  = 'bg-purple-500/15'
  'text-purple-700'                = 'text-purple-300'
  'bg-red-100'                     = 'bg-red-500/15'
  'text-red-700'                   = 'text-red-300'
  'bg-indigo-100'                  = 'bg-indigo-500/15'
  'text-indigo-700'                = 'text-indigo-300'
}

$total = 0
foreach ($f in $files) {
  $isi = Get-Content $f.FullName -Raw
  $baru = $isi
  foreach ($k in $pasangan.Keys) {
    $baru = $baru.Replace($k, $pasangan[$k])
  }
  if ($baru -ne $isi) {
    Set-Content $f.FullName $baru -NoNewline -Encoding UTF8
    $total++
    Write-Output ("diubah: " + $f.FullName)
  }
}
Write-Output ("total file diubah: " + $total)
