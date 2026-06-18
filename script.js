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

// Scroll-triggered animations with Intersection Observer
function initScrollAnimations() {
  const revealElements = document.querySelectorAll(
    '.scroll-reveal, .scroll-reveal-left, .scroll-reveal-right, .scroll-reveal-scale, .stagger-children'
  );

  if (!revealElements.length) return;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReducedMotion) {
    revealElements.forEach(el => el.classList.add('revealed'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.1,
      rootMargin: '0px 0px -40px 0px',
    }
  );

  revealElements.forEach((el) => observer.observe(el));
}

// Apply animation classes to elements
function applyAnimationClasses() {
  // Main sections
  document.querySelectorAll('.main-section').forEach((section) => {
    section.classList.add('scroll-reveal');
  });

  // Experience items
  document.querySelectorAll('.experience-item').forEach((item) => {
    item.classList.add('scroll-reveal');
  });

  // Project cards
  document.querySelectorAll('.project-card').forEach((card) => {
    card.classList.add('scroll-reveal-scale');
  });

  // Info cards
  document.querySelectorAll('.info-card').forEach((card) => {
    card.classList.add('scroll-reveal');
  });

  // Skill groups
  document.querySelectorAll('.skill-group').forEach((group) => {
    group.classList.add('scroll-reveal');
  });

  // Skill tags - stagger
  document.querySelectorAll('.skill-tags').forEach((tags) => {
    tags.classList.add('stagger-children');
  });

  // Knowledge grid
  const knowledgeGrid = document.querySelector('.knowledge-grid');
  if (knowledgeGrid) {
    knowledgeGrid.classList.add('stagger-children');
  }

  // Sidebar sections
  document.querySelectorAll('.sidebar-section').forEach((section, i) => {
    section.classList.add('scroll-reveal');
    section.style.transitionDelay = `${i * 0.1}s`;
  });

  // Stat rows
  document.querySelectorAll('.stat-row').forEach((row, i) => {
    row.classList.add('scroll-reveal');
    row.style.transitionDelay = `${i * 0.08}s`;
  });

  // Experience subheadings
  document.querySelectorAll('.exp-subhead').forEach((sub) => {
    sub.classList.add('scroll-reveal');
  });

  // Experience lists
  document.querySelectorAll('.exp-list').forEach((list) => {
    list.classList.add('stagger-children');
  });
}

// Initialize
applyAnimationClasses();
initScrollAnimations();
