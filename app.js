// ═══════════════════════════════════════════
//  HOPE WORLD — app.js
// ═══════════════════════════════════════════

// ── Text-to-speech helper ──
function hwSpeak(text) {
  if (!window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const utt   = new SpeechSynthesisUtterance(text);
  utt.lang    = 'en-US';
  utt.rate    = 0.9;
  utt.pitch   = 1.2;
  // Pick a friendly voice when available
  const voices = window.speechSynthesis.getVoices();
  const pick   = voices.find(v => v.lang.startsWith('en') && /samantha|karen|moira|zira|susan/i.test(v.name))
              || voices.find(v => v.lang.startsWith('en'));
  if (pick) utt.voice = pick;
  window.speechSynthesis.speak(utt);
}
// Voices may load asynchronously
if (window.speechSynthesis) {
  window.speechSynthesis.onvoiceschanged = () => window.speechSynthesis.getVoices();
}

// ── Global state ──
const state = {
  stars: 0,
  currentPlace: null,
  theme: localStorage.getItem("hw-theme") || "light",
  playerName: localStorage.getItem("hw-name") || "",
};

// ── Place data ──
const places = {
  hospital: {
    title: "🏥 Hospital",
    color: "border-red-300",
    activities: [
      { icon: "🩺", name: "The Doctor",    label: "Learn about care",     id: "doctor"   },
      { icon: "🦷", name: "The Teeth",     label: "Dental hygiene",       id: "teeth"    },
      { icon: "💊", name: "Medicine",      label: "Health & safety",      id: "medicine" },
      { icon: "🧬", name: "The Body",      label: "Simple anatomy",       id: "body"     },
    ],
  },
  food: {
    title: "🍎 Food Shop",
    color: "border-green-300",
    activities: [
      { icon: "🥦", name: "Vegetables",   label: "Identify vegetables",  id: "vegetables" },
      { icon: "🍓", name: "Fruits",       label: "Identify fruits",      id: "fruits"     },
      { icon: "🥗", name: "My Meal",      label: "Balanced diet",        id: "meal"       },
      { icon: "🛒", name: "Shopping",     label: "Count & choose",       id: "shopping"   },
    ],
  },
  nature: {
    title: "🌿 Nature Park",
    color: "border-emerald-400",
    activities: [
      { icon: "🦁", name: "Animals",      label: "Identify animals",     id: "animals"   },
      { icon: "�", name: "Coloring",     label: "Color the nature!",    id: "coloring"  },
      { icon: "🌦️", name: "Weather",     label: "Seasons & weather",    id: "weather"   },
      { icon: "🌱", name: "Plants",       label: "How plants grow",      id: "plants"    },
    ],
  },
  story: {
    title: "📖 Story House",
    color: "border-yellow-300",
    activities: [
      { icon: "🔤", name: "Alphabet",     label: "Letters & sounds",     id: "alphabet"  },
      { icon: "📝", name: "Words",        label: "Read & write",         id: "words"     },
      { icon: "🧩", name: "Sentences",    label: "Build a sentence",     id: "sentences" },
      { icon: "🎭", name: "My Story",     label: "Invent a story",       id: "mystory"   },
    ],
  },
  music: {
    title: "🎵 Music Room",
    color: "border-purple-300",
    activities: [
      { icon: "🥁", name: "Rhythm",       label: "Keep the beat",        id: "rhythm"      },
      { icon: "🎹", name: "Piano",        label: "Play the notes",       id: "piano"       },
      { icon: "🎤", name: "Sing",         label: "Learn a song",         id: "sing"        },
      { icon: "🎸", name: "Instruments",  label: "Identify sounds",      id: "instruments" },
    ],
  },
  money: {
    title: "💰 Money Store",
    color: "border-amber-300",
    activities: [
      { icon: "🪙", name: "Coins",        label: "Identify coins",       id: "coins"   },
      { icon: "💵", name: "Banknotes",    label: "Count money",          id: "bills"   },
      { icon: "🏷️", name: "Prices",      label: "Compare prices",       id: "prices"  },
      { icon: "🧮", name: "The Cashier",  label: "Do the math",          id: "cashier" },
    ],
  },
};

// ═══════════════════════════════════════════
//  AVATARS
// ═══════════════════════════════════════════
const AVATARS = [
  { emoji: '🧒', bg: 'linear-gradient(135deg,#a29bfe,#6bcb77)' },
  { emoji: '👧', bg: 'linear-gradient(135deg,#fd79a8,#ffd93d)' },
  { emoji: '👦', bg: 'linear-gradient(135deg,#45b7d1,#a29bfe)' },
  { emoji: '👩', bg: 'linear-gradient(135deg,#ff9f43,#ff6b6b)' },
  { emoji: '👨', bg: 'linear-gradient(135deg,#00b4d8,#6bcb77)' },
  { emoji: '🧑', bg: 'linear-gradient(135deg,#ffd93d,#4ecdc4)' },
  { emoji: '🦸', bg: 'linear-gradient(135deg,#ff6b6b,#a29bfe)' },
  { emoji: '🧙', bg: 'linear-gradient(135deg,#6bcb77,#45b7d1)' },
  { emoji: '🧝', bg: 'linear-gradient(135deg,#fd79a8,#4ecdc4)' },
  { emoji: '🤖', bg: 'linear-gradient(135deg,#45b7d1,#ffd93d)' },
];

let selectedAvatar = AVATARS[0];

function buildAvatarGrid() {
  const grid = document.getElementById('avatar-grid');
  if (!grid) return;
  grid.innerHTML = '';
  AVATARS.forEach((av, i) => {
    const btn = document.createElement('button');
    btn.className = 'avatar-btn' + (i === 0 ? ' active' : '');
    btn.textContent = av.emoji;
    btn.title = av.emoji;
    btn.onclick = () => selectAvatar(i);
    grid.appendChild(btn);
  });
}

function selectAvatar(index) {
  selectedAvatar = AVATARS[index];
  // Update grid selection
  document.querySelectorAll('.avatar-btn').forEach((b, i) => {
    b.classList.toggle('active', i === index);
  });
  // Update preview
  const preview = document.getElementById('avatar-preview');
  if (preview) {
    preview.style.background = selectedAvatar.bg;
    preview.textContent = selectedAvatar.emoji;
  }
}


const themeIcons = ["theme-icon-welcome", "theme-icon-name", "theme-icon-world", "theme-icon-place"];

function applyTheme(theme) {
  const html = document.documentElement;
  html.classList.toggle("dark",  theme === "dark");
  html.classList.toggle("light", theme !== "dark");

  themeIcons.forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.textContent = theme === "dark" ? "dark_mode" : "light_mode";
  });

  const mapImg = document.getElementById("map-img");
  if (mapImg) {
    mapImg.src = theme === "dark" ? "map_dark.png" : "map.png";
    mapImg.style.background = theme === "dark" ? "#0B0624" : "white";
  }

  localStorage.setItem("hw-theme", theme);
  state.theme = theme;
}

function toggleTheme() {
  applyTheme(state.theme === "dark" ? "light" : "dark");
}

// Load saved avatar into all rings on the page
function loadAvatarRings() {
  const emoji = localStorage.getItem("hw-avatar") || "🧒";
  const bg    = localStorage.getItem("hw-avatar-bg") || "linear-gradient(135deg,#a29bfe,#6bcb77)";
  document.querySelectorAll(".hw-avatar-ring").forEach(el => {
    el.textContent = emoji;
    el.style.background = bg;
  });
}

applyTheme(state.theme);
loadAvatarRings();

// ═══════════════════════════════════════════
//  NAVIGATION
// ═══════════════════════════════════════════
function switchScreen(id) {
  document.querySelectorAll(".screen").forEach((s) => s.classList.remove("active"));
  document.getElementById(id).classList.add("active");
  applyTheme(state.theme);
}

function showNameScreen() {
  switchScreen("screen-name");
  buildAvatarGrid();
  setTimeout(() => {
    const input = document.getElementById("name-input");
    if (input) input.focus();
  }, 300);
}

function enterWorld() {
  const input = document.getElementById("name-input");
  const name  = input ? input.value.trim() : "";

  state.playerName = name;
  if (name) localStorage.setItem("hw-name", name);

  // Save avatar
  state.avatar = selectedAvatar;
  localStorage.setItem("hw-avatar", selectedAvatar.emoji);
  localStorage.setItem("hw-avatar-bg", selectedAvatar.bg);

  const greeting = document.getElementById("companion-greeting");
  if (greeting) {
    greeting.textContent = name ? `Hello ${name}! 👋` : "Hey, Explorer! 👋";
  }

  // Update all avatar rings on current page
  document.querySelectorAll('.hw-avatar-ring').forEach(el => {
    el.textContent = selectedAvatar.emoji;
    el.style.background = selectedAvatar.bg;
  });

  // Text-to-speech greeting
  const phrase = name ? `Hello ${name}!` : "Hello! Welcome to Hope World!";
  hwSpeak(phrase);

  switchScreen("screen-world");
}

function goBack() {
  switchScreen("screen-world");
}

// ═══════════════════════════════════════════
//  OPEN A PLACE
// ═══════════════════════════════════════════
function openPlace(placeId) {
  state.currentPlace = placeId;
  const place = places[placeId];

  document.getElementById("place-title").textContent = place.title;

  const content = document.getElementById("place-content");
  content.innerHTML = `
    <div class="fade-in text-center py-2">
      <span style="font-size:72px;line-height:1;">${place.title.split(" ")[0]}</span>
      <h2 class="font-quicksand font-bold text-2xl text-primary mt-3 mb-1">${place.title}</h2>
      <p class="font-quicksand text-on-surface-variant">Choose an activity to start!</p>
    </div>
    <div class="grid grid-cols-2 gap-4 w-full max-w-md fade-in" style="animation-delay:0.1s">
      ${place.activities.map((act) => `
        <button class="activity-card bubbly-button bg-white/70 border-2 ${place.color}
                       rounded-2xl p-5 flex flex-col items-center gap-2 text-center
                       hover:scale-105 transition-transform shadow-md backdrop-blur"
                onclick="startActivity('${placeId}','${act.id}')">
          <span style="font-size:40px;line-height:1;">${act.icon}</span>
          <span class="font-quicksand font-bold text-base text-on-surface">${act.name}</span>
          <span class="font-quicksand text-xs text-on-surface-variant">${act.label}</span>
        </button>
      `).join("")}
    </div>
  `;

  switchScreen("screen-place");
}

// ═══════════════════════════════════════════
//  ACTIVITY (placeholder)
// ═══════════════════════════════════════════
function startActivity(placeId, activityId) {
  // Redirect to dedicated pages
  if (activityId === "coloring" && placeId === "nature") {
    window.location.href = "nature-coloring.html";
    return;
  }

  const place = places[placeId];
  const act   = place.activities.find((a) => a.id === activityId);
  const content = document.getElementById("place-content");

  content.innerHTML = `
    <div class="fade-in flex flex-col items-center text-center gap-4 py-4">
      <span style="font-size:80px;line-height:1;">${act.icon}</span>
      <h2 class="font-quicksand font-bold text-2xl text-primary">${act.name}</h2>
      <p class="font-quicksand text-on-surface-variant text-base">${act.label}</p>
      <div class="bg-white/60 backdrop-blur border-2 border-outline-variant rounded-2xl px-8 py-6 max-w-xs shadow-md">
        <span class="text-3xl">🚧</span>
        <p class="font-quicksand font-semibold text-on-surface mt-2">Coming soon!</p>
        <p class="font-quicksand text-on-surface-variant text-sm mt-1">Check back later to explore!</p>
      </div>
      <button onclick="openPlace('${placeId}')"
              class="bubbly-button bg-primary text-on-primary font-quicksand font-bold
                     px-8 py-3 rounded-full shadow-md hover:scale-105 transition-transform mt-2">
        ← Back to ${place.title}
      </button>
    </div>
  `;
}

// ═══════════════════════════════════════════
//  STARS
// ═══════════════════════════════════════════
function addStar(n = 1) {
  state.stars += n;
  document.getElementById("star-count").textContent       = state.stars;
  document.getElementById("star-count-place").textContent = state.stars;
}

// ═══════════════════════════════════════════
//  INIT
// ═══════════════════════════════════════════
(function init() {
  const savedName = localStorage.getItem("hw-name");
  if (savedName) {
    state.playerName = savedName;
    const greeting = document.getElementById("companion-greeting");
    if (greeting) greeting.textContent = `Hello ${savedName}! 👋`;
  }
})();
