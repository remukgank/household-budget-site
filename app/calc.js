// Matematika anggaran — fungsi murni tanpa DOM, supaya bisa diuji langsung
// dengan node. Semua uang dalam rupiah per bulan; semua persen 0–100.

import { CATEGORIES, RULE_503020 } from './data.js';

export function toNumber(value, fallback = 0) {
  const n = Number(String(value).replace(/[^0-9.-]/g, ''));
  return Number.isFinite(n) && n >= 0 ? n : fallback;
}

export function rupiah(n) {
  return 'Rp' + Math.round(n).toLocaleString('id-ID');
}

export function pct(part, whole) {
  if (!whole || whole <= 0) return 0;
  return (part / whole) * 100;
}

// Menghitung anggaran dari pemasukan dan peta kategori -> jumlah.
export function computeBudget(income, expenses) {
  const rows = CATEGORIES.map((c) => {
    const amount = toNumber(expenses[c.id]);
    return { ...c, amount, share: pct(amount, income) };
  });
  const totalExpenses = rows.reduce((s, r) => s + r.amount, 0);
  const remaining = income - totalExpenses;
  const needs = rows.filter((r) => r.group === 'kebutuhan').reduce((s, r) => s + r.amount, 0);
  const wants = rows.filter((r) => r.group === 'keinginan').reduce((s, r) => s + r.amount, 0);
  const savingsRate = income > 0 ? (remaining / income) * 100 : 0;
  return {
    income,
    rows,
    totalExpenses,
    remaining,
    needs,
    wants,
    needsShare: pct(needs, income),
    wantsShare: pct(wants, income),
    savingsRate,
    expenseShare: pct(totalExpenses, income),
    isDeficit: remaining < 0,
    // Target rupiah menurut aturan 50/30/20.
    target: {
      kebutuhan: (income * RULE_503020.kebutuhan) / 100,
      keinginan: (income * RULE_503020.keinginan) / 100,
      tabungan: (income * RULE_503020.tabungan) / 100,
    },
  };
}

// Penilaian singkat: bandingkan hasil dengan aturan 50/30/20 dan beri saran.
export function verdict(b) {
  const out = [];
  if (b.income <= 0) return ['Masukkan pemasukan bulananmu untuk mulai menghitung.'];
  if (b.isDeficit) {
    out.push(
      `Defisit ${rupiah(-b.remaining)} per bulan — pengeluaran melebihi pemasukan. Pangkas dulu pos keinginan, lalu cari pos kebutuhan yang bisa dinegosiasi (misalnya paket internet atau langganan).`,
    );
  } else if (b.savingsRate >= RULE_503020.tabungan) {
    out.push(
      `Sisa ${rupiah(b.remaining)} per bulan (${b.savingsRate.toFixed(1)}%) — sudah mencapai target tabungan 20%. Pertahankan, dan arahkan kelebihan ke dana darurat sampai 3–6 bulan pengeluaran.`,
    );
  } else if (b.savingsRate >= 10) {
    out.push(
      `Sisa ${rupiah(b.remaining)} per bulan (${b.savingsRate.toFixed(1)}%) — sudah menabung, tapi di bawah target 20%. Setiap kenaikan 1% bernilai ${rupiah(b.income / 100)} per bulan.`,
    );
  } else if (b.savingsRate > 0) {
    out.push(
      `Sisa hanya ${rupiah(b.remaining)} per bulan (${b.savingsRate.toFixed(1)}%) — tipis. Satu kejadian tak terduga bisa menghabiskannya; prioritaskan dana darurat sebelum menambah pos keinginan.`,
    );
  } else {
    out.push('Pemasukan habis tepat untuk pengeluaran — tidak ada sisa untuk ditabung.');
  }
  if (b.needsShare > 60) {
    out.push(
      `Kebutuhan ${b.needsShare.toFixed(0)}% dari pemasukan, jauh di atas patokan 50%. Ini umum untuk gaji UMP di kota besar — fokus pada 2–3 pos terbesar, bukan memangkas semuanya sedikit-sedikit.`,
    );
  } else if (b.needsShare > 50) {
    out.push(`Kebutuhan ${b.needsShare.toFixed(0)}% — sedikit di atas patokan 50%, masih wajar.`);
  }
  if (b.wantsShare > RULE_503020.keinginan) {
    out.push(
      `Keinginan ${b.wantsShare.toFixed(0)}% melebihi patokan 30%. Di sinilah ruang gerak terbesar: memangkas ${rupiah(b.wants - b.target.keinginan)} dari pos ini saja sudah mencapai target tabungan.`,
    );
  }
  return out;
}

// Dana darurat: berapa bulan pengeluaran kebutuhan yang ingin ditutup.
export function emergencyFund(monthlyNeeds, months) {
  const m = Math.max(0, Math.min(12, Math.round(months) || 0));
  return { months: m, target: monthlyNeeds * m, monthlyNeeds };
}

// Bandingkan pengeluaran rumah tangga dengan rata-rata nasional BPS
// (per kapita × jumlah anggota rumah tangga).
export function compareToNational(totalExpenses, household, bpsPerCapita) {
  const national = bpsPerCapita * Math.max(1, household);
  const diff = totalExpenses - national;
  return { national, diff, ratio: national > 0 ? totalExpenses / national : 0 };
}
