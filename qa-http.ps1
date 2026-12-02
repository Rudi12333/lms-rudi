$base = "http://localhost:3000"
function Cek($role, $email, $pages) {
  $s = New-Object Microsoft.PowerShell.Commands.WebRequestSession
  $body = @{ email = $email; password = "password123" }
  $r = Invoke-WebRequest -Uri "$base/api/auth/login" -Method Post -Body $body -WebSession $s -UseBasicParsing
  Write-Output "[$role] login -> $($r.StatusCode)"
  foreach ($p in $pages) {
    try {
      $resp = Invoke-WebRequest -Uri "$base$p" -WebSession $s -UseBasicParsing -TimeoutSec 30
      $code = $resp.StatusCode
      if ($resp.Content -match "Terjadi|error|Application error") { $code = "$code (mungkin error)" }
      Write-Output "  $p -> $code"
    } catch { Write-Output "  $p -> GAGAL: $($_.Exception.Message)" }
  }
}
Cek "Admin" "admin@lms.sch.id" @("/dashboard/admin","/dashboard/admin/pengguna","/dashboard/admin/kelas","/dashboard/admin/mapel","/dashboard/admin/jadwal","/dashboard/admin/pengumuman")
Cek "Guru" "budi@lms.sch.id" @("/dashboard/guru","/dashboard/guru/tugas","/dashboard/guru/nilai","/dashboard/guru/siswa","/dashboard/guru/jadwal","/dashboard/guru/pengumuman")
