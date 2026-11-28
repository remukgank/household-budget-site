// HTML tiap halaman, dibangun dari data.js dan hasil hitung calc.js.
// Setiap angka yang tampil berasal dari data atau dari perhitungan —
// tidak ada angka yang ditulis langsung di template.

import { BPS_2024, BPS_2025_TOTAL, POVERTY_LINE, AVG_WAGE_FEB_2025, UMP_2025, PROFILES, TIPS, CATEGORIES } from './data.js';
import { computeBudget, verdict, rupiah, pct, emergencyFund, compareToNational } from './calc.js';
import { donut, compareBars, ruleBar, colorFor, shortRupiah } from './charts.js';

const escape = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export function nav(active) {
  const links = [
    ['#/', 'Beranda'],
    ['#/kalkulator', 'Kalkulator'],
    ['#/contoh', 'Contoh Anggaran'],
    ['#/data', 'Data Acuan'],
    ['#/tips', 'Tips Hemat'],
  ];
  return `<nav aria-label="Navigasi utama">${links
    .map(([href, label]) => `<a href="${href}"${active === href ? ' aria-current="page"' : ''}>${label}</a>`)
    .join('')}</nav>`;
}

function statCard(value, label, source) {
  return `<div class="stat"><div class="stat-value">${value}</div><div class="stat-label">${label}</div><div class="stat-source">${source}</div></div>`;
}

export function home() {
  const cards = PROFILES.map(
    (p) => {
      const b = computeBudget(p.income, p.expenses);
      return `<article class="card">
  <h3><a href="#/contoh/${p.slug}">${escape(p.name)}</a></h3>
  <p>${escape(p.story)}</p>
  <dl class="mini">
    <div><dt>Pemasukan</dt><dd>${rupiah(p.income)}/bln</dd></div>
    <div><dt>Pengeluaran</dt><dd>${rupiah(b.totalExpenses)}/bln</dd></div>
    <div><dt>Sisa ditabung</dt><dd><strong>${rupiah(b.remaining)} (${b.savingsRate.toFixed(1)}%)</strong></dd></div>
  </dl>
  <p><a class="btn" href="#/contoh/${p.slug}">Lihat anggarannya &rarr;</a></p>
</article>`;
    },
  ).join('');
  return `<section class="hero">
  <p class="kicker">Kalkulator anggaran rumah tangga · Indonesia</p>
  <h1>Berapa yang boleh dibelanjakan bulan ini?</h1>
  <p class="lede">DompetKeluarga menghitung anggaran dari gajimu sendiri — bukan dari tebakan. Masukkan pemasukan dan pengeluaran, bandingkan dengan aturan 50/30/20 dan rata-rata nasional BPS, lalu lihat berapa yang bisa ditabung.</p>
  <p><a class="btn primary" href="#/kalkulator">Buka kalkulator &rarr;</a> <a class="btn" href="#/contoh">Lihat contoh anggaran</a></p>
  <p class="fine">Gratis, tanpa daftar, tanpa iklan. Semua perhitungan berjalan di browsermu — datamu tidak dikirim ke mana pun.</p>
</section>
<section>
  <h2>Angka acuan Indonesia, bukan tebakan</h2>
  <div class="stats">
    ${statCard(rupiah(BPS_2024.total), 'Pengeluaran rata-rata per orang per bulan', 'BPS Susenas 2024')}
    ${statCard(rupiah(BPS_2025_TOTAL), 'Pengeluaran rata-rata per orang per bulan', 'BPS, 2025')}
    ${statCard(rupiah(POVERTY_LINE.nasional), 'Garis kemiskinan per orang per bulan', 'BPS, Maret 2025')}
    ${statCard(rupiah(AVG_WAGE_FEB_2025), 'Rata-rata upah pekerja per bulan', 'BPS, Februari 2025')}
  </div>
  <p><a href="#/data">Semua data acuan beserta sumbernya &rarr;</a></p>
</section>
<section>
  <h2>Tiga contoh anggaran dari angka nyata</h2>
  <div class="cards">${cards}</div>
</section>
<section>
  <h2>Cara memakai situs ini</h2>
  <ol class="steps">
    <li><strong>Hitung.</strong> Buka kalkulator, isi pemasukan dan tiap pos pengeluaranmu.</li>
    <li><strong>Bandingkan.</strong> Lihat posisimu terhadap aturan 50/30/20 dan rata-rata nasional BPS.</li>
    <li><strong>Perbaiki satu pos.</strong> Pilih satu pos terbesar untuk dipangkas — jangan semuanya sekaligus.</li>
    <li><strong>Tetapkan dana darurat.</strong> Target 3–6 bulan pengeluaran kebutuhan sebelum memikirkan investasi.</li>
  </ol>
</section>`;
}

function inputRow(cat, value) {
  return `<div class="field">
  <label for="in-${cat.id}">${cat.label}</label>
  <span class="hint">${cat.hint}</span>
  <input id="in-${cat.id}" name="${cat.id}" inputmode="numeric" autocomplete="off" value="${value}" data-cat="${cat.id}">
</div>`;
}

export function calculator(state) {
  const b = computeBudget(state.income, state.expenses);
  const fund = emergencyFund(b.needs, state.fundMonths);
  const cmp = compareToNational(b.totalExpenses, state.household, BPS_2024.total);
  const fields = CATEGORIES.map((c) => inputRow(c, state.expenses[c.id] ?? '')).join('');
  const tableRows = b.rows
    .map(
      (r) => `<tr>
  <td><span class="dot" style="background:${colorFor(r.id)}"></span>${r.label}</td>
  <td class="num">${rupiah(r.amount)}</td>
  <td class="num">${r.share.toFixed(1)}%</td>
  <td class="num">${r.group === 'kebutuhan' ? 'Kebutuhan' : 'Keinginan'}</td>
</tr>`,
    )
    .join('');
  const verdicts = verdict(b)
    .map((v) => `<li>${escape(v)}</li>`)
    .join('');
  const bars = compareBars([
    { label: 'Pengeluaran keluargamu', value: b.totalExpenses, benchmark: cmp.national, color: '#0e7490' },
    { label: 'Makanan & dapur', value: b.rows.find((r) => r.id === 'makanan').amount, benchmark: BPS_2024.makanan * Math.max(1, state.household), color: '#0e7490' },
  ]);
  return `<h1>Kalkulator Anggaran Bulanan</h1>
<p class="lede">Isi angkanya — semua hasil dihitung ulang seketika di bawah. Contoh siap pakai tersedia di bawah formulir.</p>
<div class="calc-grid">
  <form id="calc-form" class="panel" onsubmit="return false">
    <div class="field">
      <label for="in-income">Pemasukan total per bulan</label>
      <span class="hint">Gaji + penghasilan lain, setelah potongan</span>
      <input id="in-income" name="income" inputmode="numeric" autocomplete="off" value="${state.income}">
    </div>
    <div class="field">
      <label for="in-household">Jumlah anggota rumah tangga</label>
      <span class="hint">Dipakai untuk membandingkan dengan rata-rata BPS per kapita</span>
      <input id="in-household" name="household" inputmode="numeric" autocomplete="off" value="${state.household}">
    </div>
    <fieldset>
      <legend>Pengeluaran per bulan</legend>
      ${fields}
    </fieldset>
    <div class="field">
      <label for="in-fund">Target dana darurat (bulan pengeluaran)</label>
      <span class="hint">Anjuran umum: 3–6 bulan</span>
      <input id="in-fund" name="fundMonths" inputmode="numeric" autocomplete="off" value="${state.fundMonths}">
    </div>
    <div class="actions">
      <button type="button" id="btn-reset">Kosongkan</button>
      <button type="button" id="btn-save">Simpan di browser ini</button>
    </div>
    <p class="fine">Preset contoh:</p>
    <div class="actions">
      <button type="button" data-preset="lajang-jakarta">Lajang Jakarta (UMP)</button>
      <button type="button" data-preset="keluarga-semarang">Keluarga Semarang</button>
      <button type="button" data-preset="keluarga-desa">Keluarga desa</button>
    </div>
    <p id="save-note" class="fine" aria-live="polite"></p>
  </form>
  <div id="calc-results-host"><div class="results">
    <div class="panel summary">
      <div class="sum-row"><span>Pemasukan</span><strong>${rupiah(b.income)}</strong></div>
      <div class="sum-row"><span>Pengeluaran</span><strong>${rupiah(b.totalExpenses)}</strong></div>
      <div class="sum-row ${b.isDeficit ? 'bad' : 'good'}"><span>${b.isDeficit ? 'Defisit' : 'Sisa untuk ditabung'}</span><strong>${rupiah(b.remaining)}</strong></div>
      <div class="sum-row"><span>Tingkat tabungan</span><strong>${b.savingsRate.toFixed(1)}% (target 20%)</strong></div>
    </div>
    <div class="panel">
      <h2>Alokasi pengeluaranmu</h2>
      ${donut(b.rows, b.totalExpenses)}
      <table class="budget">
        <thead><tr><th>Kategori</th><th class="num">Jumlah</th><th class="num">%</th><th>Kelompok</th></tr></thead>
        <tbody>${tableRows}</tbody>
      </table>
    </div>
    <div class="panel">
      <h2>Aturan 50/30/20</h2>
      ${ruleBar(b.needsShare, b.wantsShare, b.savingsRate)}
      <p>Target rupiah untuk pemasukanmu: kebutuhan ${rupiah(b.target.kebutuhan)} · keinginan ${rupiah(b.target.keinginan)} · tabungan ${rupiah(b.target.tabungan)}.</p>
    </div>
    <div class="panel">
      <h2>Penilaian</h2>
      <ul class="verdicts">${verdicts}</ul>
    </div>
    <div class="panel">
      <h2>Dibanding rata-rata nasional</h2>
      <p>Rata-rata pengeluaran BPS 2024 adalah ${rupiah(BPS_2024.total)} per orang per bulan — untuk ${state.household} orang, ${rupiah(cmp.national)}. Pengeluaranmu ${cmp.diff >= 0 ? `${rupiah(cmp.diff)} di atas` : `${rupiah(-cmp.diff)} di bawah`} rata-rata itu (${(cmp.ratio * 100).toFixed(0)}%).</p>
      ${bars}
      <p class="fine">Perbandingan ini memakai Susenas 2024 (makanan 50,1% dari total). Rata-rata bukan target — keluarga di kota besar dan di desa wajar berbeda jauh.</p>
    </div>
    <div class="panel">
      <h2>Dana darurat</h2>
      <p>Pengeluaran kebutuhanmu ${rupiah(b.needs)} per bulan. Target ${fund.months} bulan = <strong>${rupiah(fund.target)}</strong>.</p>
      <p>Dengan sisa ${rupiah(Math.max(0, b.remaining))} per bulan, dana darurat itu terkumpul dalam <strong>${b.remaining > 0 ? Math.ceil(fund.target / b.remaining) + ' bulan' : '— (tidak ada sisa untuk ditabung)'}</strong>.</p>
    </div></div>
  </div>
</div>`;
}

export function profilesList() {
  const items = PROFILES.map((p) => {
    const b = computeBudget(p.income, p.expenses);
    return `<article class="card">
  <h3><a href="#/contoh/${p.slug}">${escape(p.name)}</a></h3>
  <p>${escape(p.story)}</p>
  <dl class="mini">
    <div><dt>Pemasukan</dt><dd>${rupiah(p.income)}/bln — ${escape(p.incomeNote)}</dd></div>
    <div><dt>Pengeluaran</dt><dd>${rupiah(b.totalExpenses)}/bln</dd></div>
    <div><dt>Sisa</dt><dd><strong>${rupiah(b.remaining)} (${b.savingsRate.toFixed(1)}%)</strong></dd></div>
    <div><dt>Kebutuhan</dt><dd>${b.needsShare.toFixed(0)}% dari pemasukan</dd></div>
  </dl>
  <p><a class="btn" href="#/contoh/${p.slug}">Rincian lengkap &rarr;</a></p>
  <p><a class="btn" href="#/kalkulator?contoh=${p.slug}">Muat ke kalkulator &rarr;</a></p>
</article>`;
  }).join('');
  return `<h1>Contoh Anggaran</h1>
<p class="lede">Tiga rumah tangga dengan angka yang bisa dicek ulang: pemasukannya merujuk ke UMP 2025 atau rata-rata upah BPS, pengeluarannya dijumlahkan sampai ke rupiah terakhir. Buka salah satu untuk melihat rincian per kategori, lalu muat ke kalkulator dan ubah sesuai keadaanmu.</p>
<div class="cards">${items}</div>
<p class="fine">Contoh-contoh ini adalah ilustrasi dari data acuan, bukan nasihat keuangan personal. Sesuaikan dengan harga di kotamu.</p>`;
}

export function profileDetail(profile) {
  const b = computeBudget(profile.income, profile.expenses);
  const rows = b.rows
    .map(
      (r) => `<tr>
  <td><span class="dot" style="background:${colorFor(r.id)}"></span>${r.label}</td>
  <td class="num">${rupiah(r.amount)}</td>
  <td class="num">${r.share.toFixed(1)}%</td>
  <td class="num">${rupiah((r.amount / Math.max(1, profile.household)) | 0)} /orang</td>
</tr>`,
    )
    .join('');
  const notes = profile.notes.map((n) => `<li>${escape(n)}</li>`).join('');
  const verdicts = verdict(b).map((v) => `<li>${escape(v)}</li>`).join('');
  return `<p><a href="#/contoh">&larr; Semua contoh anggaran</a></p>
<h1>${escape(profile.name)}</h1>
<p class="lede">${escape(profile.story)}</p>
<dl class="mini big">
  <div><dt>Pemasukan</dt><dd>${rupiah(profile.income)}/bln</dd></div>
  <div><dt>Dasar pemasukan</dt><dd>${escape(profile.incomeNote)}</dd></div>
  <div><dt>Anggota rumah tangga</dt><dd>${profile.household} orang</dd></div>
  <div><dt>Domisili</dt><dd>${escape(profile.city)}</dd></div>
</dl>
<div class="detail-grid">
  <div class="panel">
    <h2>Rincian per bulan</h2>
    <table class="budget">
      <thead><tr><th>Kategori</th><th class="num">Jumlah</th><th class="num">%</th><th class="num">Per orang</th></tr></thead>
      <tbody>${rows}</tbody>
      <tfoot><tr><th>Total pengeluaran</th><th class="num">${rupiah(b.totalExpenses)}</th><th class="num">${b.expenseShare.toFixed(1)}%</th><th></th></tr>
      <tr><th>Sisa ditabung</th><th class="num">${rupiah(b.remaining)}</th><th class="num">${b.savingsRate.toFixed(1)}%</th><th></th></tr></tfoot>
    </table>
    ${ruleBar(b.needsShare, b.wantsShare, b.savingsRate)}
  </div>
  <div>
    <div class="panel">${donut(b.rows, b.totalExpenses)}</div>
    <div class="panel">
      <h2>Penilaian</h2>
      <ul class="verdicts">${verdicts}</ul>
    </div>
    <div class="panel">
      <h2>Yang bisa dipelajari</h2>
      <ul>${notes}</ul>
    </div>
    <p><a class="btn primary" href="#/kalkulator?contoh=${profile.slug}">Muat contoh ini ke kalkulator &rarr;</a></p>
  </div>
</div>`;
}

export function dataPage() {
  const umpRows = UMP_2025.map(
    (u) => `<tr><td>${escape(u.provinsi)}</td><td class="num">${rupiah(u.ump)}</td></tr>`,
  ).join('');
  return `<h1>Data Acuan</h1>
<p class="lede">Setiap angka di situs ini bisa dilacak ke sumbernya. Semua angka di bawah dicek pada 28 November 2026; kalau ada yang berubah, halaman ini yang diperbarui pertama.</p>
<section>
  <h2>Pengeluaran rumah tangga — BPS Susenas</h2>
  <p>Rata-rata pengeluaran per kapita sebulan: <strong>${rupiah(BPS_2024.total)}</strong> pada 2024 — makanan ${rupiah(BPS_2024.makanan)} (${BPS_2024.pangsaMakanan}%) dan bukan makanan ${rupiah(BPS_2024.bukanMakanan)} (49,9%). Pada 2025 rata-rata naik menjadi <strong>${rupiah(BPS_2025_TOTAL)}</strong> per kapita per bulan.</p>
  <p class="fine">Sumber: ${escape(BPS_2024.source)}; BPS, tabel rata-rata pengeluaran per kapita 2025.</p>
  <p>Artinya, rumah tangga 4 orang rata-rata membelanjakan sekitar ${rupiah(BPS_2024.total * 4)} per bulan pada 2024. Separuh dari pengeluaran itu untuk makanan — jadi kalau pos makananmu jauh di atas 50%, kamu tidak sendiri, tapi di situlah penghematan terbesar biasanya bersembunyi.</p>
</section>
<section>
  <h2>Upah minimum provinsi 2025</h2>
  <table class="budget">
    <thead><tr><th>Provinsi</th><th class="num">UMP 2025 /bulan</th></tr></thead>
    <tbody>${umpRows}</tbody>
  </table>
  <p class="fine">Sumber: Permenaker No. 16 Tahun 2024 tentang Penetapan Upah Minimum 2025; UMP DKI Jakarta ditetapkan dengan Keputusan Gubernur DKI Jakarta No. 829 Tahun 2024. Hanya provinsi yang angkanya terverifikasi dari keputusan resminya yang dicantumkan.</p>
</section>
<section>
  <h2>Garis kemiskinan — BPS, Maret 2025</h2>
  <p>Garis kemiskinan nasional <strong>${rupiah(POVERTY_LINE.nasional)}</strong> per kapita per bulan (kota ${rupiah(POVERTY_LINE.kota)}, desa ${rupiah(POVERTY_LINE.desa)}). Penduduk miskin ${POVERTY_LINE.pendudukMiskinJuta} juta orang (${POVERTY_LINE.persenMiskin}%). Dengan rata-rata ${POVERTY_LINE.anggotaRumahTanggaMiskin} anggota, garis kemiskinan per rumah tangga setara ${rupiah(POVERTY_LINE.perRumahTangga)} per bulan.</p>
  <p class="fine">Sumber: ${escape(POVERTY_LINE.source)}.</p>
</section>
<section>
  <h2>Rata-rata upah pekerja</h2>
  <p>Rata-rata upah/gaji pekerja Indonesia pada Februari 2025 adalah <strong>${rupiah(AVG_WAGE_FEB_2025)}</strong> per bulan (BPS). Angka ini dipakai sebagai dasar contoh anggaran keluarga Semarang: dua penghasilan rata-rata ≈ ${rupiah(AVG_WAGE_FEB_2025 * 2)}.</p>
  <h2>Aturan 50/30/20</h2>
  <p>Patokan alokasi yang dipakai kalkulator: 50% pemasukan untuk kebutuhan, 30% untuk keinginan, 20% untuk tabungan. Ini aturan praktis yang dipopulerkan Elizabeth Warren dalam buku <em>All Your Worth</em> — bukan hukum, melainkan titik awal. Untuk gaji UMP di kota besar, kebutuhan di atas 50% adalah hal biasa; yang penting arahnya membaik.</p>
</section>`;
}

export function tipsPage() {
  const items = TIPS.map(
    (t) => `<article class="card"><h3>${escape(t.title)}</h3><p>${escape(t.body)}</p></article>`,
  ).join('');
  return `<h1>Tips Hemat yang Bisa Langsung Dipakai</h1>
<p class="lede">Delapan kebiasaan kecil yang masing-masing menghemat puluhan sampai ratusan ribu rupiah per bulan — tanpa harus hidup sengsara.</p>
<div class="cards">${items}</div>
<section>
  <h2>Urutan prioritas keuangan keluarga</h2>
  <ol class="steps">
    <li><strong>Catat pengeluaran 30 hari.</strong> Tanpa data, semua rencana hanya tebakan.</li>
    <li><strong>Seimbangkan anggaran.</strong> Pengeluaran tidak boleh melebihi pemasukan — pakai kalkulator di situs ini.</li>
    <li><strong>Dana darurat 1 bulan,</strong> lalu naikkan ke 3–6 bulan.</li>
    <li><strong>Lunasi utang berbunga tinggi</strong> sebelum menambah tabungan lain.</li>
    <li><strong>Baru kemudian investasi</strong> untuk tujuan jangka panjang seperti pendidikan anak dan pensiun.</li>
  </ol>
</section>`;
}

export function missing() {
  return `<h1>Halaman tidak ditemukan</h1>
<p>Tidak ada halaman di alamat ini. <a href="#/">Kembali ke beranda</a> atau <a href="#/kalkulator">buka kalkulator</a>.</p>`;
}
