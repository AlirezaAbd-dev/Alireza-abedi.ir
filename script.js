const html = document.documentElement;

// ========================================
// Language Toggle
// ========================================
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

  // Trigger counters and animations for visible language container
  setTimeout(() => {
    initCounterAnimations();
  }, 100);
}

langButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    setLang(btn.dataset.lang);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
});

const savedLang = localStorage.getItem('preferred-lang') || 'fa';
setLang(savedLang);

// ========================================
// Theme Toggle
// ========================================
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

// ========================================
// Top Scroll Progress Bar
// ========================================
const progressBar = document.getElementById('scroll-progress');

function updateScrollProgress() {
  if (!progressBar) return;
  const scrollTop = window.scrollY || document.documentElement.scrollTop;
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  const scrollPercent = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
  progressBar.style.width = `${Math.min(Math.max(scrollPercent, 0), 100)}%`;
}

window.addEventListener('scroll', updateScrollProgress, { passive: true });
updateScrollProgress();

// ========================================
// Dynamic Ambient Spotlight & Card Specular Lighting
// ========================================
let mouseX = window.innerWidth / 2;
let mouseY = window.innerHeight / 2;
let ticking = false;

function updateSpotlight() {
  document.documentElement.style.setProperty('--mouse-x', `${mouseX}px`);
  document.documentElement.style.setProperty('--mouse-y', `${mouseY}px`);
  ticking = false;
}

window.addEventListener('mousemove', (e) => {
  mouseX = e.clientX;
  mouseY = e.clientY;
  if (!ticking) {
    requestAnimationFrame(updateSpotlight);
    ticking = true;
  }
}, { passive: true });

// Local card specular highlights
function initCardSpecularLighting() {
  const cards = document.querySelectorAll('.project-card, .info-card, .knowledge-item');
  cards.forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      card.style.setProperty('--card-x', `${x}px`);
      card.style.setProperty('--card-y', `${y}px`);
    }, { passive: true });
  });
}

// ========================================
// Copy-to-Clipboard with Toast Feedback
// ========================================
const toast = document.getElementById('copy-toast');
let toastTimer = null;

function showToast(text, isPersian) {
  if (!toast) return;
  const msg = isPersian ? `کپی شد: ${text} ✓` : `Copied: ${text} ✓`;
  toast.textContent = msg;
  toast.classList.add('show');

  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove('show');
  }, 2400);
}

document.querySelectorAll('.copy-trigger').forEach((btn) => {
  btn.addEventListener('click', async (e) => {
    e.preventDefault();
    const textToCopy = btn.dataset.copy;
    if (!textToCopy) return;

    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(textToCopy);
      } else {
        // Fallback for older environments
        const textArea = document.createElement('textarea');
        textArea.value = textToCopy;
        textArea.style.position = 'fixed';
        textArea.style.opacity = '0';
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
      }
      const isPersian = html.getAttribute('lang') === 'fa';
      showToast(textToCopy, isPersian);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  });
});

// ========================================
// Persian Digit Helper
// ========================================
function toPersianDigits(numStr) {
  const persianDigits = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
  return String(numStr).replace(/[0-9]/g, (w) => persianDigits[+w]);
}

// ========================================
// Animated Number Counters on Scroll
// ========================================
function animateCounter(el) {
  const target = parseFloat(el.dataset.counter);
  const decimals = parseInt(el.dataset.decimals || '0', 10);
  const isPersian = el.dataset.lang === 'fa' || html.getAttribute('lang') === 'fa';
  const duration = 1200; // ms
  const startTime = performance.now();

  function easeOutQuad(t) {
    return t * (2 - t);
  }

  function step(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const easedProgress = easeOutQuad(progress);
    const currentVal = (target * easedProgress).toFixed(decimals);

    el.textContent = isPersian ? toPersianDigits(currentVal) : currentVal;

    if (progress < 1) {
      requestAnimationFrame(step);
    } else {
      el.textContent = isPersian ? toPersianDigits(target.toFixed(decimals)) : target.toFixed(decimals);
    }
  }

  requestAnimationFrame(step);
}

function initCounterAnimations() {
  const counters = document.querySelectorAll('[data-counter]');
  if (!counters.length) return;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReducedMotion) {
    counters.forEach((el) => {
      const target = parseFloat(el.dataset.counter);
      const decimals = parseInt(el.dataset.decimals || '0', 10);
      const isPersian = el.dataset.lang === 'fa';
      el.textContent = isPersian ? toPersianDigits(target.toFixed(decimals)) : target.toFixed(decimals);
    });
    return;
  }

  const counterObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.2 });

  counters.forEach((el) => counterObserver.observe(el));
}

// ========================================
// Scroll-triggered Animations with Intersection Observer
// ========================================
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

// ========================================
// Initialize All Modules
// ========================================
applyAnimationClasses();
initScrollAnimations();
initCardSpecularLighting();
initCounterAnimations();
