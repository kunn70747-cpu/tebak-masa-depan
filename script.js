/**
 * script.js — Logika aplikasi "Tebak Masa Depan"
 * Menangani: validasi input, ramalan acak, loading, riwayat,
 * localStorage, angka keberuntungan, efek suara, dan easter egg.
 */

// ===== Konstanta =====
const STORAGE_KEY = 'tebakMasaDepan_history';
const LOADING_DURATION = 2000;

const NORMAL_ANSWERS = [
  'Kemungkinan besar iya.',
  'Sepertinya tidak.',
  'Coba lagi nanti.',
  'Mending tidur dulu.',
  'Jangan berharap terlalu tinggi.',
  'Gas terus!',
  'Peluangnya cukup besar.',
  'Tidak hari ini.',
  'Tanda-tandanya bagus.',
  'Wah... agak sulit.',
  'Semesta mendukungmu.',
  'Fokus kuliah dulu.',
  'Jangan tanya mantan.',
  'Besok coba lagi.',
  'Kamu sudah tahu jawabannya.',
  'Rahasia alam semesta.',
  '50:50.',
  'Percayalah pada usahamu.',
  'Hati-hati mengambil keputusan.',
  'Jawabannya ada di dompetmu.',
];

const LOVE_KEYWORDS = ['mantan', 'cinta', 'jodoh', 'nikah'];

const LOVE_ANSWERS = [
  'Aduh, urusan hati lagi?',
  'Cenayang juga bingung.',
  'Coba tanyakan ke dia langsung.',
  'Jangan terlalu bucin.',
  'Takdir memang misterius.',
];

const LOVE_EASTER_EGG_CHANCE = 0.3;

// ===== Elemen DOM =====
const questionInput = document.getElementById('question');
const predictBtn = document.getElementById('predict-btn');
const loadingEl = document.getElementById('loading');
const resultEl = document.getElementById('result');
const resultTextEl = document.getElementById('result-text');
const luckyNumberEl = document.getElementById('lucky-number');
const historyListEl = document.getElementById('history-list');
const clearHistoryBtn = document.getElementById('clear-history-btn');

// ===== Inisialisasi =====
document.addEventListener('DOMContentLoaded', () => {
  renderHistory();
  predictBtn.addEventListener('click', handlePredict);
  clearHistoryBtn.addEventListener('click', handleClearHistory);
  questionInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') handlePredict();
  });
});

// ===== Handler Utama =====

/**
 * Menangani klik tombol "Ramalkan!"
 */
function handlePredict() {
  const question = questionInput.value.trim();

  if (!question) {
    alert('Minimal tanya dulu dong 😭');
    questionInput.focus();
    return;
  }

  playMagicSound();
  setUIState('loading');

  setTimeout(() => {
    const answer = getRandomAnswer(question);
    const luckyNumber = getRandomLuckyNumber();
    const timestamp = new Date();

    showResult(answer, luckyNumber);
    saveToHistory({ question, answer, timestamp: timestamp.toISOString() });
    renderHistory();
    setUIState('result');
  }, LOADING_DURATION);
}

/**
 * Menghapus seluruh riwayat setelah konfirmasi
 */
function handleClearHistory() {
  const confirmed = confirm('Yakin mau hapus semua riwayat ramalan?');
  if (!confirmed) return;

  localStorage.removeItem(STORAGE_KEY);
  renderHistory();
}

// ===== Logika Ramalan =====

/**
 * Memilih jawaban acak, dengan easter egg untuk pertanyaan cinta
 */
function getRandomAnswer(question) {
  const lowerQuestion = question.toLowerCase();
  const isLoveQuestion = LOVE_KEYWORDS.some((keyword) => lowerQuestion.includes(keyword));

  if (isLoveQuestion && Math.random() < LOVE_EASTER_EGG_CHANCE) {
    return pickRandom(LOVE_ANSWERS);
  }

  return pickRandom(NORMAL_ANSWERS);
}

/**
 * Menghasilkan angka keberuntungan 1–100
 */
function getRandomLuckyNumber() {
  return Math.floor(Math.random() * 100) + 1;
}

// ===== Tampilan UI =====

/**
 * Mengatur state tampilan: loading, result, atau idle
 */
function setUIState(state) {
  predictBtn.disabled = state === 'loading';

  if (state === 'loading') {
    loadingEl.classList.remove('hidden');
    resultEl.classList.add('hidden');
    resultEl.classList.remove('show');
    return;
  }

  loadingEl.classList.add('hidden');

  if (state === 'result') {
    resultEl.classList.remove('hidden');
    // Trigger ulang animasi dengan reflow
    void resultEl.offsetWidth;
    resultEl.classList.add('show');
  }
}

/**
 * Menampilkan hasil ramalan dan angka keberuntungan
 */
function showResult(answer, luckyNumber) {
  resultTextEl.textContent = answer;
  luckyNumberEl.textContent = `Angka keberuntunganmu hari ini: ${luckyNumber} 🍀`;
}

// ===== Riwayat & localStorage =====

/**
 * Mengambil riwayat dari localStorage
 */
function getHistory() {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

/**
 * Menyimpan entri baru ke riwayat (terbaru di depan)
 */
function saveToHistory(entry) {
  const history = getHistory();
  history.unshift(entry);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
}

/**
 * Merender daftar riwayat ke DOM
 */
function renderHistory() {
  const history = getHistory();
  historyListEl.innerHTML = '';

  if (history.length === 0) {
    historyListEl.innerHTML =
      '<li class="history-empty">Belum ada ramalan. Coba tanyakan sesuatu!</li>';
    return;
  }

  history.forEach((item) => {
    const li = document.createElement('li');
    li.className = 'history-item';

    const questionP = document.createElement('p');
    questionP.className = 'history-question';
    questionP.textContent = `❓ ${item.question}`;

    const answerP = document.createElement('p');
    answerP.className = 'history-answer';
    answerP.textContent = `🔮 ${item.answer}`;

    const timeP = document.createElement('p');
    timeP.className = 'history-time';
    timeP.textContent = formatTimestamp(item.timestamp);

    li.append(questionP, answerP, timeP);
    historyListEl.appendChild(li);
  });
}

/**
 * Memformat timestamp menjadi string yang mudah dibaca
 */
function formatTimestamp(isoString) {
  const date = new Date(isoString);
  return date.toLocaleString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

// ===== Utilitas =====

/**
 * Memilih elemen acak dari array
 */
function pickRandom(array) {
  return array[Math.floor(Math.random() * array.length)];
}

// ===== Efek Suara Magic (Web Audio API) =====

/**
 * Memutar efek suara magic sederhana tanpa file eksternal
 */
function playMagicSound() {
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;

    const ctx = new AudioContext();
    const now = ctx.currentTime;

    // Oscillator utama — nada naik seperti "whoosh magic"
    const osc1 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(300, now);
    osc1.frequency.exponentialRampToValueAtTime(900, now + 0.3);
    osc1.frequency.exponentialRampToValueAtTime(500, now + 0.6);
    gain1.gain.setValueAtTime(0.25, now);
    gain1.gain.exponentialRampToValueAtTime(0.01, now + 0.7);
    osc1.connect(gain1);
    gain1.connect(ctx.destination);
    osc1.start(now);
    osc1.stop(now + 0.7);

    // Oscillator kedua — sparkle tinggi
    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(800, now + 0.1);
    osc2.frequency.exponentialRampToValueAtTime(1400, now + 0.4);
    gain2.gain.setValueAtTime(0.1, now + 0.1);
    gain2.gain.exponentialRampToValueAtTime(0.01, now + 0.5);
    osc2.connect(gain2);
    gain2.connect(ctx.destination);
    osc2.start(now + 0.1);
    osc2.stop(now + 0.5);

    // Tutup context setelah selesai agar tidak menumpuk
    osc1.onended = () => ctx.close();
  } catch {
    // Abaikan jika browser tidak mendukung audio
  }
}
