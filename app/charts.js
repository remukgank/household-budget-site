// Grafik SVG tanpa pustaka — donut alokasi dan batang perbandingan.
// Semua grafik digambar dari angka yang sama dengan tabelnya, jadi tidak ada
// grafik yang menampilkan angka berbeda dari teks di sampingnya.

const COLORS = {
  makanan: '#0e7490',
  tempat_tinggal: '#1d4ed8',
  transportasi: '#7c3aed',
  tagihan: '#0f766e',
  pendidikan: '#b45309',
  kesehatan: '#be185d',
  hiburan: '#65a30d',
  lainnya: '#64748b',
};

export function colorFor(id) {
  return COLORS[id] ?? '#64748b';
}

// Donut: irisan per kategori, dengan lubang tengah berisi total pengeluaran.
export function donut(rows, total, size = 260) {
  const cx = size / 2;
  const cy = size / 2;
  const r = size / 2 - 14;
  const inner = r - 34;
  let angle = -Math.PI / 2;
  const parts = [];
  for (const row of rows) {
    if (row.amount <= 0 || total <= 0) continue;
    const frac = row.amount / total;
    const sweep = frac * Math.PI * 2;
    const large = sweep > Math.PI ? 1 : 0;
    const x1 = cx + r * Math.cos(angle);
    const y1 = cy + r * Math.sin(angle);
    const x2 = cx + r * Math.cos(angle + sweep);
    const y2 = cy + r * Math.sin(angle + sweep);
    const ix1 = cx + inner * Math.cos(angle + sweep);
    const iy1 = cy + inner * Math.sin(angle + sweep);
    const ix2 = cx + inner * Math.cos(angle);
    const iy2 = cy + inner * Math.sin(angle);
    parts.push(
      `<path d="M ${x1.toFixed(1)} ${y1.toFixed(1)} A ${r} ${r} 0 ${large} 1 ${x2.toFixed(1)} ${y2.toFixed(1)} L ${ix1.toFixed(1)} ${iy1.toFixed(1)} A ${inner} ${inner} 0 ${large} 0 ${ix2.toFixed(1)} ${iy2.toFixed(1)} Z" fill="${colorFor(row.id)}"><title>${row.label}</title></path>`,
    );
    angle += sweep;
  }
  const center = total > 0
    ? `<text x="${cx}" y="${cy - 4}" text-anchor="middle" class="donut-total">${shortRupiah(total)}</text><text x="${cx}" y="${cy + 18}" text-anchor="middle" class="donut-label">per bulan</text>`
    : `<text x="${cx}" y="${cy}" text-anchor="middle" class="donut-label">Belum ada data</text>`;
  return `<svg viewBox="0 0 ${size} ${size}" role="img" aria-label="Diagram alokasi pengeluaran" class="donut">${parts.join('')}${center}</svg>`;
}

export function shortRupiah(n) {
  if (n >= 1000000) return 'Rp' + (n / 1000000).toLocaleString('id-ID', { maximumFractionDigits: 1 }) + ' jt';
  if (n >= 1000) return 'Rp' + Math.round(n / 1000) + ' rb';
  return 'Rp' + Math.round(n);
}

// Batang horizontal: nilai sendiri vs pembanding, dengan label angka.
export function compareBars(pairs) {
  const max = Math.max(1, ...pairs.map((p) => p.value), ...pairs.map((p) => p.benchmark));
  const rows = pairs
    .map(
      (p) => `<div class="bar-row">
  <div class="bar-name">${p.label}</div>
  <div class="bar-track"><div class="bar-fill" style="width:${((p.value / max) * 100).toFixed(1)}%;background:${p.color}"></div><div class="bar-mark" style="left:${((p.benchmark / max) * 100).toFixed(1)}%"></div></div>
  <div class="bar-values"><span>${shortRupiah(p.value)}</span><span class="bar-bench">rata-rata ${shortRupiah(p.benchmark)}</span></div>
</div>`,
    )
    .join('');
  return `<div class="bars">${rows}</div>`;
}

// Batang 50/30/20: tiga segmen (kebutuhan, keinginan, tabungan) dalam satu bar.
export function ruleBar(needsShare, wantsShare, savingsShare) {
  const clamp = (v) => Math.max(0, Math.min(100, v));
  return `<div class="rulebar" role="img" aria-label="Kebutuhan ${needsShare.toFixed(0)} persen, keinginan ${wantsShare.toFixed(0)} persen, tabungan ${savingsShare.toFixed(0)} persen">
  <div class="rule-seg needs" style="width:${clamp(needsShare).toFixed(1)}%"></div>
  <div class="rule-seg wants" style="width:${clamp(wantsShare).toFixed(1)}%"></div>
  <div class="rule-seg saves" style="width:${clamp(Math.max(0, savingsShare)).toFixed(1)}%"></div>
</div>
<div class="rule-legend">
  <span><i class="sw needs"></i>Kebutuhan ${needsShare.toFixed(1)}%</span>
  <span><i class="sw wants"></i>Keinginan ${wantsShare.toFixed(1)}%</span>
  <span><i class="sw saves"></i>Tabungan ${Math.max(0, savingsShare).toFixed(1)}%</span>
</div>
<p class="rule-target">Patokan 50/30/20: kebutuhan 50% · keinginan 30% · tabungan 20%</p>`;
}
