// ===== ALIŞKANLIK ADI =====
const habitName = localStorage.getItem("habit_name") || "Alışkanlığım";
document.getElementById("habitName").textContent = habitName;
document.title = "Streak — " + habitName;

// Alışkanlık yoksa ana sayfaya gönder
if (!localStorage.getItem("habit_name")) {
  window.location.href = "index.html";
}

// ===== VERİ =====
const KEY = "habit365_data";
let data = [];

try {
  data = JSON.parse(localStorage.getItem(KEY)) || [];
} catch (e) { data = []; }

if (data.length !== 365) {
  data = Array(365).fill("empty");
}

// ===== BUGÜNÜN İNDEKSİ =====
const today = new Date();
const startOfYear = new Date(today.getFullYear(), 0, 1);
const todayIndex = Math.floor((today - startOfYear) / 86400000);

// ===== GRID OLUŞTUR =====
const grid = document.getElementById("grid");

for (let i = 0; i < 365; i++) {
  const el = document.createElement("div");
  el.className = "day";
  el.textContent = i + 1;

  if (i === todayIndex) el.classList.add("today");
  if (i > todayIndex)   el.classList.add("future");

  if (data[i] === "done")   el.classList.add("done");
  if (data[i] === "missed") el.classList.add("missed");

  el.addEventListener("click", () => {
    if (i > todayIndex) return; // Gelecek günlere tıklanamaz

    if (data[i] === "empty") {
      data[i] = "done";
      el.classList.add("done");
    } else if (data[i] === "done") {
      data[i] = "missed";
      el.classList.remove("done");
      el.classList.add("missed");
    } else {
      data[i] = "empty";
      el.classList.remove("missed");
    }

    kaydet();
    guncelle();
  });

  grid.appendChild(el);
}

// ===== KAYDET =====
function kaydet() {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch (e) { console.error("Kayıt hatası:", e); }
}

// ===== SERİ ROZETLERI =====
function getBadge(streak) {
  if (streak >= 180) return "🚀";
  if (streak >= 100) return "💎";
  if (streak >= 60)  return "⚡";
  if (streak >= 30)  return "🔥";
  if (streak >= 10)  return "🌱";
  return "○";
}

function getBadgeMsg(streak) {
  if (streak >= 180) return "Unstoppable — Sen artık bir efsanesin!";
  if (streak >= 100) return "💎 100+ gün! Elmas seri devam ediyor.";
  if (streak >= 60)  return "⚡ 60 günü geçtin — çok az kişi buraya gelir!";
  if (streak >= 30)  return "🔥 30 gün! Artık bu alışkanlık sende var.";
  if (streak >= 10)  return "🌱 İlk serine ulaştın! Devam et!";
  const kalan = 10 - streak;
  if (streak === 0)  return "İlk seriye " + 10 + " gün kaldı!";
  return "İlk seriye " + kalan + " gün kaldı!";
}

// ===== EN UZUN SERİYİ BUL =====
function getMaxStreak() {
  let max = 0, cur = 0;
  for (let i = 0; i < 365; i++) {
    if (data[i] === "done") { cur++; if (cur > max) max = cur; }
    else cur = 0;
  }
  return max;
}

// ===== BUGÜNDEN GERİ SERİ =====
function getCurrentStreak() {
  let streak = 0;
  for (let i = todayIndex; i >= 0; i--) {
    if (data[i] === "done") streak++;
    else break;
  }
  return streak;
}

// ===== GÜNCELLE =====
function guncelle() {
  const done   = data.filter(d => d === "done").length;
  const missed = data.filter(d => d === "missed").length;
  const empty  = 365 - done - missed;

  document.getElementById("countDone").textContent   = done;
  document.getElementById("countMissed").textContent = missed;
  document.getElementById("countEmpty").textContent  = empty;

  const streak    = getCurrentStreak();
  const maxStreak = getMaxStreak();

  document.getElementById("streakNum").textContent   = streak;
  document.getElementById("streakBadge").textContent = getBadge(streak);
  document.getElementById("streakMsg").textContent   = getBadgeMsg(streak);
  document.getElementById("bestStreak").textContent  = maxStreak;

  const hero = document.getElementById("streakHero");
  if (streak >= 10) {
    hero.classList.add("on-fire");
  } else {
    hero.classList.remove("on-fire");
  }

  // Progress bar (sonraki 10'a kadar ilerleme)
  const nextMilestone = Math.ceil((streak + 0.1) / 10) * 10;
  const prevMilestone = nextMilestone - 10;
  const progress = ((streak - prevMilestone) / 10) * 100;
  document.getElementById("progressFill").style.width = Math.min(progress, 100) + "%";
  document.getElementById("progressLabel").textContent =
    (streak - prevMilestone) + " / 10";
}

// ===== SIFIRLA =====
document.getElementById("resetBtn").addEventListener("click", () => {
  const onay = confirm("Tüm veriler silinsin mi? Bu işlem geri alınamaz.");
  if (onay) {
    data = Array(365).fill("empty");
    document.querySelectorAll(".day").forEach(el => {
      el.classList.remove("done", "missed");
    });
    kaydet();
    guncelle();
  }
});

// ===== MODAL =====
function openInfo() {
  document.getElementById("modalOverlay").classList.add("open");
}

function closeInfo() {
  document.getElementById("modalOverlay").classList.remove("open");
}

// ===== BAŞLANGIÇ =====
guncelle();
