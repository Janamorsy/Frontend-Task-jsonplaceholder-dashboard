
// Theme handling
const THEME_KEY = "jp_theme";
function applyTheme(theme){
  const isDark = theme === "dark";
  document.documentElement.classList.toggle('dark', isDark);
  localStorage.setItem(THEME_KEY, isDark ? "dark" : "light");
  const label = document.querySelector('#themeLabel');
  if(label){ label.textContent = isDark ? "Light" : "Dark"; }
}
function initTheme(){
  const saved = localStorage.getItem(THEME_KEY) || (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  applyTheme(saved);
}
function toggleTheme(){ applyTheme(document.documentElement.classList.contains('dark') ? 'light' : 'dark'); }

// Loader
function showLoader(){ $('.loader-overlay').addClass('active').fadeIn(120); }
function hideLoader(){ $('.loader-overlay').removeClass('active').fadeOut(120); }

// Toastr defaults
toastr.options = {
  positionClass: 'toast-bottom-left',
  timeOut: 2400,
  closeButton: true,
  progressBar: true
};

// LocalStorage helpers
function lsGet(key, fallback){ try{ const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; }catch(e){ return fallback; } }
function lsSet(key, value){ localStorage.setItem(key, JSON.stringify(value)); }

// API endpoints
const API = {
  users: 'https://jsonplaceholder.typicode.com/users',
  posts: 'https://jsonplaceholder.typicode.com/posts',
  comments: (postId) => `https://jsonplaceholder.typicode.com/comments?postId=${postId}`
};
