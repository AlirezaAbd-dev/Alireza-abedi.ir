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

  // Trigger counters and update role rotator on language change
  setTimeout(() => {
    initCounterAnimations();
  }, 100);

  if (window.roleRotator) {
    window.roleRotator.restart();
  }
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
  if (window.ambientConstellation) {
    window.ambientConstellation.updateTheme(theme);
  }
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
let scrollTicking = false;

function updateScrollProgress() {
  scrollTicking = false;
  if (!progressBar) return;
  const scrollTop = window.scrollY || document.documentElement.scrollTop;
  if (scrollTop <= 0) {
    progressBar.style.width = '0%';
    return;
  }
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  const scrollPercent = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
  progressBar.style.width = `${Math.min(Math.max(scrollPercent, 0), 100)}%`;
}

function scheduleScrollProgress() {
  if (!scrollTicking) {
    scrollTicking = true;
    requestAnimationFrame(updateScrollProgress);
  }
}

window.addEventListener('scroll', scheduleScrollProgress, { passive: true });
requestAnimationFrame(updateScrollProgress);

// ========================================
// Dynamic Ambient Spotlight & Card Specular Lighting
// ========================================
let mouseX = 0;
let mouseY = 0;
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

// ========================================
// High-Performance Interactive Constellation Canvas
// ========================================
function initAmbientConstellation() {
  const canvas = document.getElementById('ambient-canvas');
  if (!canvas) return null;

  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) return null;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReducedMotion) return null;

  let width = 0;
  let height = 0;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let resizeTicking = false;

  function resize() {
    resizeTicking = false;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener('resize', () => {
    if (!resizeTicking) {
      resizeTicking = true;
      requestAnimationFrame(resize);
    }
  }, { passive: true });

  const particleCount = Math.min(Math.floor((width * height) / 18000), 75);
  const particles = [];

  let isLight = html.getAttribute('data-theme') === 'light';
  let pColor = isLight ? '184, 134, 11' : '212, 162, 76';

  class Particle {
    constructor() {
      this.reset(true);
    }

    reset(initial = false) {
      this.x = initial ? Math.random() * width : Math.random() < 0.5 ? 0 : width;
      this.y = initial ? Math.random() * height : Math.random() * height;
      this.vx = (Math.random() - 0.5) * 0.45;
      this.vy = (Math.random() - 0.5) * 0.45;
      this.radius = Math.random() * 1.5 + 0.8;
      this.alpha = Math.random() * 0.45 + 0.2;
      this.baseAlpha = this.alpha;
    }

    update() {
      this.x += this.vx;
      this.y += this.vy;

      if (this.x < 0 || this.x > width) this.vx *= -1;
      if (this.y < 0 || this.y > height) this.vy *= -1;

      // Mouse gentle repulsion / illumination
      const dx = mouseX - this.x;
      const dy = mouseY - this.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 140) {
        this.alpha = Math.min(this.baseAlpha + (1 - dist / 140) * 0.5, 0.9);
      } else {
        this.alpha = this.baseAlpha;
      }
    }

    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${pColor}, ${this.alpha})`;
      ctx.fill();
    }
  }

  for (let i = 0; i < particleCount; i++) {
    particles.push(new Particle());
  }

  let isRunning = true;
  let animId = null;

  function render() {
    if (!isRunning) return;

    ctx.clearRect(0, 0, width, height);

    // Draw connecting constellation lines
    const maxDist = 115;
    for (let i = 0; i < particles.length; i++) {
      const p1 = particles[i];
      p1.update();
      p1.draw();

      for (let j = i + 1; j < particles.length; j++) {
        const p2 = particles[j];
        const dx = p1.x - p2.x;
        const dy = p1.y - p2.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < maxDist) {
          const lineAlpha = (1 - dist / maxDist) * 0.18;
          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.strokeStyle = `rgba(${pColor}, ${lineAlpha})`;
          ctx.lineWidth = 0.75;
          ctx.stroke();
        }
      }

      // Connect to mouse if near
      const mdx = p1.x - mouseX;
      const mdy = p1.y - mouseY;
      const mDist = Math.sqrt(mdx * mdx + mdy * mdy);
      if (mDist < 140) {
        const mAlpha = (1 - mDist / 140) * 0.28;
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(mouseX, mouseY);
        ctx.strokeStyle = `rgba(${pColor}, ${mAlpha})`;
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    }

    animId = requestAnimationFrame(render);
  }

  animId = requestAnimationFrame(render);

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      isRunning = false;
      cancelAnimationFrame(animId);
    } else {
      isRunning = true;
      animId = requestAnimationFrame(render);
    }
  });

  return {
    updateTheme(theme) {
      isLight = theme === 'light';
      pColor = isLight ? '184, 134, 11' : '212, 162, 76';
    }
  };
}

// ========================================
// Hero Role Rotator (Bilingual Typewriter)
// ========================================
function initRoleRotator() {
  const enRoles = [
    'Frontend Team Lead',
    'Full-Stack Architect',
    'Next.js & React Specialist',
    'Clean Architecture Expert'
  ];

  const faRoles = [
    'لید تیم فرانت‌اند',
    'معمار و توسعه‌دهنده فول‌استک',
    'متخصص Next.js و React',
    'طراح معماری تمیز و DDD'
  ];

  const enTarget = document.getElementById('role-text-en');
  const faTarget = document.getElementById('role-text-fa');

  let currentIdx = 0;
  let charIdx = 0;
  let isDeleting = false;
  let timeoutId = null;

  function tick() {
    const isPersian = html.getAttribute('lang') === 'fa';
    const roles = isPersian ? faRoles : enRoles;
    const targetEl = isPersian ? faTarget : enTarget;

    if (!targetEl) {
      timeoutId = setTimeout(tick, 1000);
      return;
    }

    const currentText = roles[currentIdx % roles.length];

    if (isDeleting) {
      charIdx--;
      targetEl.textContent = currentText.substring(0, charIdx);
    } else {
      charIdx++;
      targetEl.textContent = currentText.substring(0, charIdx);
    }

    let typeSpeed = isDeleting ? 40 : 80;

    if (!isDeleting && charIdx === currentText.length) {
      typeSpeed = 2200; // Pause at full word
      isDeleting = true;
    } else if (isDeleting && charIdx === 0) {
      isDeleting = false;
      currentIdx++;
      typeSpeed = 400; // Pause before next word
    }

    timeoutId = setTimeout(tick, typeSpeed);
  }

  tick();

  return {
    restart() {
      clearTimeout(timeoutId);
      charIdx = 0;
      isDeleting = false;
      tick();
    }
  };
}

// ========================================
// Floating Navigation Dock & ScrollSpy
// ========================================
function initFloatingNav() {
  const navPills = document.querySelectorAll('.nav-pill');
  if (!navPills.length) return;

  const sectionIds = [
    'summary',
    'skills',
    'experience',
    'projects',
    'knowledge'
  ];

  // Smooth scroll handler
  navPills.forEach((pill) => {
    pill.addEventListener('click', (e) => {
      e.preventDefault();
      const targetId = pill.getAttribute('href');
      if (!targetId) return;

      const targetEl = document.querySelector(targetId);
      if (targetEl) {
        const offset = 80;
        const bodyRect = document.body.getBoundingClientRect().top;
        const elementRect = targetEl.getBoundingClientRect().top;
        const elementPosition = elementRect - bodyRect;
        const offsetPosition = elementPosition - offset;

        window.scrollTo({
          top: offsetPosition,
          behavior: 'smooth'
        });
      }
    });
  });

  // ScrollSpy with IntersectionObserver
  const isPersian = () => html.getAttribute('lang') === 'fa';

  const observerCallback = (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const id = entry.target.id;
        const prefix = isPersian() ? 'fa-' : 'en-';
        if (id.startsWith(prefix)) {
          const cleanId = id.replace(prefix, '');
          const href = `#${id}`;

          navPills.forEach((pill) => {
            pill.classList.toggle('active', pill.getAttribute('href') === href);
          });
        }
      }
    });
  };

  const spyObserver = new IntersectionObserver(observerCallback, {
    rootMargin: '-20% 0px -60% 0px',
    threshold: 0.1
  });

  // Observe both language sections
  ['en', 'fa'].forEach((lang) => {
    sectionIds.forEach((sec) => {
      const el = document.getElementById(`${lang}-${sec}`);
      if (el) spyObserver.observe(el);
    });
  });
}

// ========================================
// 3D Card Tilt & Specular Lighting Engine
// ========================================
function init3DCardTilt() {
  const cards = document.querySelectorAll('.project-card, .info-card, .knowledge-item');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReducedMotion) return;

  cards.forEach((card) => {
    let bounds;

    function onMouseEnter() {
      bounds = card.getBoundingClientRect();
      card.style.transition = 'transform 0.1s ease-out, box-shadow 0.25s ease';
    }

    function onMouseMove(e) {
      if (!bounds) bounds = card.getBoundingClientRect();
      const mouseXRel = e.clientX - bounds.left;
      const mouseYRel = e.clientY - bounds.top;

      // Update specular gradient position
      card.style.setProperty('--card-x', `${mouseXRel}px`);
      card.style.setProperty('--card-y', `${mouseYRel}px`);

      // Calculate 3D tilt
      const xPct = (mouseXRel / bounds.width - 0.5) * 2;
      const yPct = (mouseYRel / bounds.height - 0.5) * 2;

      const maxTilt = 5.5; // degrees
      const rotX = -yPct * maxTilt;
      const rotY = xPct * maxTilt;

      card.style.transform = `perspective(1000px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) scale3d(1.015, 1.015, 1.015)`;
    }

    function onMouseLeave() {
      card.style.transition = 'transform 0.4s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.4s ease';
      card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
    }

    card.addEventListener('mouseenter', onMouseEnter, { passive: true });
    card.addEventListener('mousemove', onMouseMove, { passive: true });
    card.addEventListener('mouseleave', onMouseLeave, { passive: true });
  });
}

// ========================================
// Interactive Button Click Ripple
// ========================================
function initButtonRipples() {
  const rippleTargets = document.querySelectorAll(
    '.contact-link, .lang-toggle button, #theme-toggle, .print-btn, .nav-pill'
  );

  rippleTargets.forEach((target) => {
    target.classList.add('ripple-target');
    target.addEventListener('click', function (e) {
      const rect = this.getBoundingClientRect();
      const circle = document.createElement('span');
      const diameter = Math.max(rect.width, rect.height);
      const radius = diameter / 2;

      circle.style.width = circle.style.height = `${diameter}px`;
      circle.style.left = `${e.clientX - rect.left - radius}px`;
      circle.style.top = `${e.clientY - rect.top - radius}px`;
      circle.classList.add('btn-ripple');

      const existingRipple = this.querySelector('.btn-ripple');
      if (existingRipple) existingRipple.remove();

      this.appendChild(circle);

      setTimeout(() => {
        circle.remove();
      }, 600);
    });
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
  document.querySelectorAll('.knowledge-grid').forEach((grid) => {
    grid.classList.add('stagger-children');
  });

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
// Initialize All Modules on DOM Ready
// ========================================
applyAnimationClasses();
initScrollAnimations();
requestAnimationFrame(() => {
  window.ambientConstellation = initAmbientConstellation();
});
window.roleRotator = initRoleRotator();
initFloatingNav();
init3DCardTilt();
initButtonRipples();
initCounterAnimations();
