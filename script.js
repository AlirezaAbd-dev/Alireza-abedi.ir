const html = document.documentElement;

// Language
const langButtons = document.querySelectorAll('.lang-toggle button');

function setLang(lang) {
  if (lang === 'fa') {
    html.setAttribute('dir', 'rtl');
    html.setAttribute('lang', 'fa');
  } else {
    html.setAttribute('dir', 'ltr');
    html.setAttribute('lang', 'en');
  }
  langButtons.forEach((b) => {
    b.classList.toggle('active', b.dataset.lang === lang);
  });
  localStorage.setItem('preferred-lang', lang);
}

langButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    setLang(btn.dataset.lang);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
});

const savedLang = localStorage.getItem('preferred-lang') || 'fa';
setLang(savedLang);

// Theme
const themeToggle = document.getElementById('theme-toggle');

function setTheme(theme) {
  html.setAttribute('data-theme', theme);
  localStorage.setItem('preferred-theme', theme);
}

function toggleTheme() {
  const current = html.getAttribute('data-theme');
  setTheme(current === 'light' ? 'dark' : 'light');
}

if (themeToggle) {
  themeToggle.addEventListener('click', toggleTheme);
}

const savedTheme = localStorage.getItem('preferred-theme') || 'dark';
setTheme(savedTheme);
