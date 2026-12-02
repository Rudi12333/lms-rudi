const fs = require('fs');
const files = [
  'src/components/views.tsx',
  'src/app/landing-page.tsx',
  'src/app/dashboard/guru/page.tsx',
  'src/app/dashboard/siswa/page.tsx',
  'src/app/dashboard/siswa/tugas/page.tsx',
  'src/app/dashboard/kepsek/page.tsx',
  'src/app/dashboard/kurikulum/page.tsx',
  'src/app/dashboard/guru/siswa/page.tsx',
  'src/app/dashboard/guru/tugas/page.tsx',
  'src/app/dashboard/guru/nilai/page.tsx',
  'src/app/dashboard/admin/kelas/page.tsx',
  'src/app/dashboard/admin/page.tsx',
  'src/app/dashboard/siswa/nilai/page.tsx',
];
for (const f of files) {
  if (!fs.existsSync(f)) continue;
  let s = fs.readFileSync(f, 'utf8');
  const b = s;
  s = s.split(' â€¢ ').join(' • ');
  s = s.split(' â€” ').join(' — ');
  s = s.split('â†’').join('→');
  s = s.split('Â·').join('·');
  s = s.split('Â').join('');
  if (s !== b) { fs.writeFileSync(f, s, 'utf8'); console.log('fixed', f); }
}
