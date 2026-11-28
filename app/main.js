// DompetKeluarga — kalkulator anggaran rumah tangga Indonesia.
//
//   #/                  beranda + angka acuan
//   #/kalkulator        kalkulator interaktif (isi angka, hasil dihitung langsung)
//   #/kalkulator?contoh=<slug>  kalkulator dengan contoh dimuat
//   #/contoh            tiga contoh anggaran dari data nyata
//   #/contoh/<slug>     rincian satu contoh anggaran
//   #/data              data acuan BPS / UMP beserta sumbernya
//   #/tips              tips hemat
//
// window.__shotReady false selama halaman dirender dan true setelah tampil,
// supaya skrip screenshot tahu kapan menangkap layar. State kalkulator
// disimpan di localStorage hanya bila pengguna menekan "Simpan".

import { CATEGORIES, PROFILES } from './data.js';
import { toNumber } from './calc.js';
import { home, calculator, profilesList, profileDetail, dataPage, tipsPage, missing, nav } from './views.js';

const app = document.getElementById('app');
const headerNav = document.getElementById('site-nav');
const STORE_KEY = 'dompetkeluarga-v1';

function defaultState() {
  const expenses = {};
  for (const c of CATEGORIES) expenses[c.id] = 0;
  return { income: 0, household: 4, fundMonths: 3, expenses };
}

function loadState() {
  const state = defaultState();
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return state;
    const saved = JSON.parse(raw);
    if (typeof saved.income === 'number') state.income = saved.income;
    if (typeof saved.household === 'number') state.household = saved.household;
    if (typeof saved.fundMonths === 'number') state.fundMonths = saved.fundMonths;
    for (const c of CATEGORIES) {
      if (saved.expenses && typeof saved.expenses[c.id] === 'number') state.expenses[c.id] = saved.expenses[c.id];
    }
  } catch {
    // localStorage rusak atau tidak tersedia: pakai state kosong.
  }
  return state;
}

function stateFromProfile(slug) {
  const profile = PROFILES.find((p) => p.slug === slug);
  if (!profile) return null;
  return {
    income: profile.income,
    household: profile.household,
    fundMonths: 3,
    expenses: { ...profile.expenses },
  };
}

let calcState = loadState();

// Membaca state kalkulator dari input yang sedang tampil di layar.
function readForm() {
  const income = document.getElementById('in-income');
  if (!income) return;
  calcState.income = toNumber(income.value);
  calcState.household = Math.max(1, Math.round(toNumber(document.getElementById('in-household').value, 1)));
  calcState.fundMonths = Math.max(0, Math.min(12, Math.round(toNumber(document.getElementById('in-fund').value, 3))));
  for (const c of CATEGORIES) {
    const el = document.getElementById(`in-${c.id}`);
    if (el) calcState.expenses[c.id] = toNumber(el.value);
  }
}

// Menggambar ulang hanya panel hasil dengan state terbaru, tanpa
// menghilangkan fokus dari input yang sedang diketik.
function rerenderResults() {
  const holder = document.getElementById('calc-results-host');
  if (!holder) return;
  const tmp = document.createElement('div');
  tmp.innerHTML = calculator(calcState);
  const fresh = tmp.querySelector('.results');
  const current = document.querySelector('.results');
  if (fresh && current) current.replaceWith(fresh);
}

function wireCalculator() {
  const form = document.getElementById('calc-form');
  if (!form) return;
  form.addEventListener('input', (event) => {
    if (event.target.matches('input')) {
      readForm();
      rerenderResults();
    }
  });
  const reset = document.getElementById('btn-reset');
  if (reset) {
    reset.addEventListener('click', () => {
      calcState = defaultState();
      render();
    });
  }
  const save = document.getElementById('btn-save');
  if (save) {
    save.addEventListener('click', () => {
      readForm();
      try {
        localStorage.setItem(STORE_KEY, JSON.stringify(calcState));
        document.getElementById('save-note').textContent = 'Tersimpan di browser ini.';
      } catch {
        document.getElementById('save-note').textContent = 'Tidak bisa menyimpan di browser ini.';
      }
    });
  }
  form.querySelectorAll('[data-preset]').forEach((button) => {
    button.addEventListener('click', () => {
      const next = stateFromProfile(button.dataset.preset);
      if (next) {
        calcState = next;
        // Hapus ?contoh= dari URL supaya render() tidak menimpa preset
        // yang baru dipilih dengan preset dari tautan sebelumnya.
        history.replaceState(null, '', '#/kalkulator');
        render();
      }
    });
  });
}

function render() {
  window.__shotReady = false;
  const hash = location.hash || '#/';
  const [pathPart, queryPart] = hash.slice(2).split('?');
  const path = pathPart || '';
  const query = new URLSearchParams(queryPart || '');
  let html;
  let title;
  let active = '#/';
  if (path === '' || path === '/') {
    html = home();
    title = 'DompetKeluarga — Anggaran Rumah Tangga Indonesia';
  } else if (path === 'kalkulator') {
    const preset = query.get('contoh');
    if (preset) {
      const next = stateFromProfile(preset);
      if (next) calcState = next;
    }
    html = calculator(calcState);
    title = 'Kalkulator Anggaran Bulanan | DompetKeluarga';
    active = '#/kalkulator';
  } else if (path === 'contoh') {
    html = profilesList();
    title = 'Contoh Anggaran | DompetKeluarga';
    active = '#/contoh';
  } else if (path.startsWith('contoh/')) {
    const profile = PROFILES.find((p) => p.slug === decodeURIComponent(path.slice('contoh/'.length)));
    if (profile) {
      html = profileDetail(profile);
      title = `${profile.name} | DompetKeluarga`;
    } else {
      html = missing();
      title = 'Tidak ditemukan | DompetKeluarga';
    }
    active = '#/contoh';
  } else if (path === 'data') {
    html = dataPage();
    title = 'Data Acuan | DompetKeluarga';
    active = '#/data';
  } else if (path === 'tips') {
    html = tipsPage();
    title = 'Tips Hemat | DompetKeluarga';
    active = '#/tips';
  } else {
    html = missing();
    title = 'Tidak ditemukan | DompetKeluarga';
  }
  document.title = title;
  headerNav.innerHTML = nav(active);
  app.innerHTML = html;
  wireCalculator();
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener('hashchange', render);
render();
