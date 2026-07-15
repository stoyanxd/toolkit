// KIT — shared behavior (theme, sidebar, toast) across all pages

var THEME_KEY = "kit_theme";

function applyTheme(theme) {
  var icon = document.getElementById("themeIcon");
  if (icon) icon.textContent = theme === "light" ? "☾" : "☀";
  var r = document.documentElement.style;
  if (theme === "light") {
    r.setProperty("--bg",         "#f4f6f8");
    r.setProperty("--surface",    "#ffffff");
    r.setProperty("--surface2",   "#f0f2f5");
    r.setProperty("--border",     "#d0d7de");
    r.setProperty("--border2",    "#c8d0da");
    r.setProperty("--text",       "#1c2128");
    r.setProperty("--muted",      "#656d76");
    r.setProperty("--muted2",     "#9198a1");
    r.setProperty("--accent",     "#0969da");
    r.setProperty("--accent-dim", "rgba(9,105,218,0.1)");
    r.setProperty("--accent-mid", "rgba(9,105,218,0.3)");
    r.setProperty("--danger",     "#cf222e");
    r.setProperty("--success",    "#1a7f37");
    r.setProperty("--warning",    "#9a6700");
  } else {
    r.setProperty("--bg",         "#0d1117");
    r.setProperty("--surface",    "#161b22");
    r.setProperty("--surface2",   "#1c2128");
    r.setProperty("--border",     "#21262d");
    r.setProperty("--border2",    "#30363d");
    r.setProperty("--text",       "#E6EDF3");
    r.setProperty("--muted",      "#7d8590");
    r.setProperty("--muted2",     "#484f58");
    r.setProperty("--accent",     "#4A7FB5");
    r.setProperty("--accent-dim", "rgba(74,127,181,0.1)");
    r.setProperty("--accent-mid", "rgba(74,127,181,0.3)");
    r.setProperty("--danger",     "#f85149");
    r.setProperty("--success",    "#3fb950");
    r.setProperty("--warning",    "#d29922");
  }
}

function toggleTheme() {
  var current = localStorage.getItem(THEME_KEY) || "dark";
  var next = current === "dark" ? "light" : "dark";
  localStorage.setItem(THEME_KEY, next);
  applyTheme(next);
}

(function() {
  applyTheme(localStorage.getItem(THEME_KEY) || "dark");
})();

function openSidebar() {
  document.getElementById("sidebar").classList.add("open");
  document.getElementById("sidebarOverlay").classList.add("open");
  document.body.style.overflow = "hidden";
}
function closeSidebar() {
  document.getElementById("sidebar").classList.remove("open");
  document.getElementById("sidebarOverlay").classList.remove("open");
  document.body.style.overflow = "";
}
document.addEventListener("DOMContentLoaded", function() {
  var overlay = document.getElementById("sidebarOverlay");
  if (overlay) overlay.addEventListener("click", closeSidebar);
});
document.addEventListener("keydown", function(e) { if (e.key === "Escape") closeSidebar(); });

var _toastTimer = null;
function showToast(msg, type) {
  var t = document.getElementById("kitToast");
  if (!t) {
    t = document.createElement("div");
    t.id = "kitToast";
    t.className = "toast";
    document.body.appendChild(t);
  }
  t.textContent = msg;
  t.className = "toast " + (type || "");
  clearTimeout(_toastTimer);
  setTimeout(function() { t.classList.add("show"); }, 10);
  _toastTimer = setTimeout(function() { t.classList.remove("show"); }, 2500);
}
