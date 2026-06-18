const buttons = document.querySelectorAll('.lang-toggle button');
const html = document.documentElement;

function setLang(lang) {
  if (lang === 'fa') {
    html.setAttribute('dir', 'rtl');
    html.setAttribute('lang', 'fa');
  } else {
    html.setAttribute('dir', 'ltr');
    html.setAttribute('lang', 'en');
  }
  buttons.forEach((b) => {
    b.classList.toggle('active', b.dataset.lang === lang);
  });
  localStorage.setItem('preferred-lang', lang);
}

buttons.forEach((btn) => {
  btn.addEventListener('click', () => {
    setLang(btn.dataset.lang);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
});

const savedLang = localStorage.getItem('preferred-lang');
if (savedLang) {
  setLang(savedLang);
} else {
  setLang('fa');
}
