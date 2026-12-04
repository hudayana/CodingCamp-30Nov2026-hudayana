/* ═══════════════════════════════════════════════════
   LIFE DASHBOARD — script.js
   Features:
     Required  : Greeting, Focus Timer, To-Do List, Quick Links
     Challenge 1: Light / Dark Mode
     Challenge 2: Custom Name
     Challenge 3: Sort Tasks
═══════════════════════════════════════════════════ */

// ─────────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────────

/** Read a value from localStorage; return defaultValue if missing. */
function lsGet(key, defaultValue) {
  const raw = localStorage.getItem(key);
  if (raw === null) return defaultValue;
  try { return JSON.parse(raw); } catch { return raw; }
}

/** Write a value to localStorage (serialised as JSON). */
function lsSet(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

// ─────────────────────────────────────────────────
// GREETING + DATE / TIME CLOCK
// ─────────────────────────────────────────────────

function getGreetingWord() {
  const h = new Date().getHours();
  if (h < 12) return "Selamat pagi";
  if (h < 15) return "Selamat siang";
  if (h < 18) return "Selamat sore";
  return "Selamat malam";
}

function formatDateTime(date) {
  const days = ["Minggu","Senin","Selasa","Rabu","Kamis","Jumat","Sabtu"];
  const months = [
    "Januari","Februari","Maret","April","Mei","Juni",
    "Juli","Agustus","September","Oktober","November","Desember",
  ];
  const day  = days[date.getDay()];
  const d    = date.getDate();
  const mon  = months[date.getMonth()];
  const y    = date.getFullYear();
  const hh   = String(date.getHours()).padStart(2, "0");
  const mm   = String(date.getMinutes()).padStart(2, "0");
  const ss   = String(date.getSeconds()).padStart(2, "0");
  return `${day}, ${d} ${mon} ${y} · ${hh}:${mm}:${ss}`;
}

const greetingEl = document.getElementById("greeting");
const dateTimeEl = document.getElementById("date-time");

function tickClock() {
  const now = new Date();
  greetingEl.textContent = getGreetingWord() + ",";
  dateTimeEl.textContent = formatDateTime(now);
}

tickClock();
setInterval(tickClock, 1000);

// ─────────────────────────────────────────────────
// CHALLENGE 2 — CUSTOM NAME
// ─────────────────────────────────────────────────

const usernameEl  = document.getElementById("username");
const btnEditName = document.getElementById("btn-edit-name");
const nameForm    = document.getElementById("name-form");
const nameInput   = document.getElementById("name-input");

// Load saved name
usernameEl.textContent = lsGet("userName", "Traveler");

btnEditName.addEventListener("click", () => {
  nameForm.classList.toggle("hidden");
  if (!nameForm.classList.contains("hidden")) {
    nameInput.value = usernameEl.textContent;
    nameInput.focus();
  }
});

nameForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = nameInput.value.trim();
  if (!name) return;
  usernameEl.textContent = name;
  lsSet("userName", name);
  nameForm.classList.add("hidden");
});

// ─────────────────────────────────────────────────
// CHALLENGE 1 — LIGHT / DARK MODE
// ─────────────────────────────────────────────────

const themeToggle = document.getElementById("theme-toggle");
const html        = document.documentElement;

function applyTheme(theme) {
  html.setAttribute("data-theme", theme);
  themeToggle.textContent = theme === "dark" ? "☀️" : "🌙";
  themeToggle.setAttribute("aria-label", theme === "dark" ? "Mode terang" : "Mode gelap");
}

// Restore saved theme (or respect OS preference)
const savedTheme = lsGet("theme", null);
if (savedTheme) {
  applyTheme(savedTheme);
} else if (window.matchMedia("(prefers-color-scheme: dark)").matches) {
  applyTheme("dark");
}

themeToggle.addEventListener("click", () => {
  const current = html.getAttribute("data-theme") || "light";
  const next    = current === "dark" ? "light" : "dark";
  applyTheme(next);
  lsSet("theme", next);
});

// ─────────────────────────────────────────────────
// FOCUS TIMER (Pomodoro-style)
// ─────────────────────────────────────────────────

const timerDisplay = document.getElementById("timer-display");
const btnStart     = document.getElementById("btn-start");
const btnPause     = document.getElementById("btn-pause");
const btnReset     = document.getElementById("btn-reset");
const presetBtns   = document.querySelectorAll(".preset");

let totalSeconds  = 25 * 60; // default 25 min
let remainSeconds = totalSeconds;
let timerInterval = null;
let timerRunning  = false;

function formatTime(seconds) {
  const m = String(Math.floor(seconds / 60)).padStart(2, "0");
  const s = String(seconds % 60).padStart(2, "0");
  return `${m}:${s}`;
}

function renderTimer() {
  timerDisplay.textContent = formatTime(remainSeconds);
}

function startTimer() {
  if (timerRunning) return;
  timerRunning = true;
  timerInterval = setInterval(() => {
    if (remainSeconds <= 0) {
      clearInterval(timerInterval);
      timerRunning = false;
      timerDisplay.textContent = "00:00";
      // Simple browser notification-like alert
      if (Notification && Notification.permission === "granted") {
        new Notification("⏱ Waktu habis!", { body: "Sesi fokusmu selesai. Istirahat dulu!" });
      } else {
        alert("⏱ Waktu habis! Sesi fokusmu selesai.");
      }
      return;
    }
    remainSeconds--;
    renderTimer();
  }, 1000);
}

function pauseTimer() {
  clearInterval(timerInterval);
  timerRunning = false;
}

function resetTimer() {
  pauseTimer();
  remainSeconds = totalSeconds;
  renderTimer();
}

btnStart.addEventListener("click", startTimer);
btnPause.addEventListener("click", pauseTimer);
btnReset.addEventListener("click", resetTimer);

presetBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    pauseTimer();
    totalSeconds  = parseInt(btn.dataset.minutes, 10) * 60;
    remainSeconds = totalSeconds;
    renderTimer();
  });
});

// Request notification permission for end-of-timer
if (Notification && Notification.permission === "default") {
  Notification.requestPermission();
}

renderTimer();

// ─────────────────────────────────────────────────
// TO-DO LIST (+ CHALLENGE 3: Sort Tasks)
// ─────────────────────────────────────────────────

/**
 * Task object shape:
 *   { id: string, text: string, done: boolean, createdAt: number }
 */

let tasks = lsGet("tasks", []);

const todoForm    = document.getElementById("todo-form");
const todoInput   = document.getElementById("todo-input");
const todoList    = document.getElementById("todo-list");
const todoCount   = document.getElementById("todo-count");
const sortSelect  = document.getElementById("sort-select");
const btnClearDone = document.getElementById("btn-clear-done");

function saveTasks() {
  lsSet("tasks", tasks);
}

function getSortedTasks() {
  const mode  = sortSelect.value;
  const copy  = [...tasks];
  if (mode === "az")     return copy.sort((a, b) => a.text.localeCompare(b.text));
  if (mode === "za")     return copy.sort((a, b) => b.text.localeCompare(a.text));
  if (mode === "done")   return copy.sort((a, b) => (b.done ? 1 : 0) - (a.done ? 1 : 0));
  if (mode === "undone") return copy.sort((a, b) => (a.done ? 1 : 0) - (b.done ? 1 : 0));
  return copy; // default: insertion order
}

function renderTasks() {
  const sorted = getSortedTasks();
  todoList.innerHTML = "";

  sorted.forEach((task) => {
    const li = document.createElement("li");
    li.className = "todo-item" + (task.done ? " done" : "");
    li.dataset.id = task.id;

    const cb = document.createElement("input");
    cb.type    = "checkbox";
    cb.checked = task.done;
    cb.setAttribute("aria-label", "Tandai selesai");
    cb.addEventListener("change", () => toggleTask(task.id));

    const span = document.createElement("span");
    span.className   = "todo-item__text";
    span.textContent = task.text;

    // Edit button
    const editBtn = document.createElement("button");
    editBtn.className   = "btn--edit";
    editBtn.textContent = "✏️";
    editBtn.setAttribute("aria-label", "Edit tugas");
    editBtn.addEventListener("click", () => startEdit(task.id, li, span));

    const del = document.createElement("button");
    del.className   = "btn--danger";
    del.textContent = "🗑";
    del.setAttribute("aria-label", "Hapus tugas");
    del.addEventListener("click", () => deleteTask(task.id));

    li.append(cb, span, editBtn, del);
    todoList.appendChild(li);
  });

  // Update count
  const remaining = tasks.filter((t) => !t.done).length;
  todoCount.textContent = remaining === 0
    ? "Semua tugas selesai 🎉"
    : `${remaining} tugas tersisa`;
}

function startEdit(id, li, span) {
  // Prevent opening multiple edit rows at once
  if (todoList.querySelector(".todo-item--editing")) return;

  li.classList.add("todo-item--editing");
  span.classList.add("hidden");

  const task = tasks.find((t) => t.id === id);

  const input = document.createElement("input");
  input.type      = "text";
  input.className = "todo-edit-input";
  input.value     = task.text;
  input.maxLength = 80;

  const saveBtn = document.createElement("button");
  saveBtn.className   = "btn btn--small";
  saveBtn.textContent = "Simpan";
  saveBtn.addEventListener("click", () => saveEdit(id, input.value));

  const cancelBtn = document.createElement("button");
  cancelBtn.className   = "btn btn--small btn--ghost";
  cancelBtn.textContent = "Batal";
  cancelBtn.addEventListener("click", () => renderTasks());

  // Insert after span, before edit/delete buttons
  span.insertAdjacentElement("afterend", cancelBtn);
  span.insertAdjacentElement("afterend", saveBtn);
  span.insertAdjacentElement("afterend", input);

  input.focus();
  input.select();

  // Save on Enter, cancel on Escape
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter")  { e.preventDefault(); saveEdit(id, input.value); }
    if (e.key === "Escape") { renderTasks(); }
  });
}

function saveEdit(id, newText) {
  const text = newText.trim();
  if (!text) return;
  const task = tasks.find((t) => t.id === id);
  if (task) {
    task.text = text;
    saveTasks();
    renderTasks();
  }
}

function addTask(text) {
  tasks.push({
    id: Date.now().toString(),
    text,
    done: false,
    createdAt: Date.now(),
  });
  saveTasks();
  renderTasks();
}

function toggleTask(id) {
  const task = tasks.find((t) => t.id === id);
  if (task) {
    task.done = !task.done;
    saveTasks();
    renderTasks();
  }
}

function deleteTask(id) {
  tasks = tasks.filter((t) => t.id !== id);
  saveTasks();
  renderTasks();
}

todoForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const text = todoInput.value.trim();
  if (!text) return;
  addTask(text);
  todoInput.value = "";
  todoInput.focus();
});

btnClearDone.addEventListener("click", () => {
  tasks = tasks.filter((t) => !t.done);
  saveTasks();
  renderTasks();
});

sortSelect.addEventListener("change", renderTasks);

renderTasks();

// ─────────────────────────────────────────────────
// QUICK LINKS
// ─────────────────────────────────────────────────

/**
 * Link object shape:
 *   { id: string, label: string, url: string }
 */

let links = lsGet("links", []);

const linkForm  = document.getElementById("link-form");
const linkLabel = document.getElementById("link-label");
const linkUrl   = document.getElementById("link-url");
const linksGrid = document.getElementById("links-grid");

function saveLinks() {
  lsSet("links", links);
}

function getFaviconUrl(url) {
  try {
    const origin = new URL(url).origin;
    return `https://www.google.com/s2/favicons?domain=${origin}&sz=32`;
  } catch {
    return null;
  }
}

function renderLinks() {
  linksGrid.innerHTML = "";

  links.forEach((link) => {
    const a = document.createElement("a");
    a.className = "link-card";
    a.href      = link.url;
    a.target    = "_blank";
    a.rel       = "noopener noreferrer";

    const favicon = getFaviconUrl(link.url);
    if (favicon) {
      const img = document.createElement("img");
      img.src   = favicon;
      img.alt   = "";
      img.className = "link-card__favicon";
      img.onerror   = () => img.remove(); // hide broken favicon
      a.appendChild(img);
    }

    const labelSpan = document.createElement("span");
    labelSpan.textContent = link.label;
    a.appendChild(labelSpan);

    // Delete button (stop propagation so the link doesn't open)
    const del = document.createElement("button");
    del.className   = "link-card__delete";
    del.textContent = "✕";
    del.setAttribute("aria-label", "Hapus link");
    del.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      deleteLink(link.id);
    });
    a.appendChild(del);

    linksGrid.appendChild(a);
  });
}

function addLink(label, url) {
  // Prepend https:// if no protocol given
  if (!/^https?:\/\//i.test(url)) url = "https://" + url;
  links.push({ id: Date.now().toString(), label, url });
  saveLinks();
  renderLinks();
}

function deleteLink(id) {
  links = links.filter((l) => l.id !== id);
  saveLinks();
  renderLinks();
}

linkForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const label = linkLabel.value.trim();
  const url   = linkUrl.value.trim();
  if (!label || !url) return;
  addLink(label, url);
  linkLabel.value = "";
  linkUrl.value   = "";
  linkLabel.focus();
});

renderLinks();
