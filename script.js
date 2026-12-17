/* ==========================================================================
   Sanjai — Light Golden-Yellow & White Portfolio JavaScript
   Handles navigation, typing animation, code preview tabs, scroll reveal,
   live GitHub API integration, and one-click email copying.
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initTypingEffect();
  initCodeTabs();
  initScrollReveal();
  initGitHubStats();
  initCopyEmail();
  setYear();
});

function initNavbar() {
  const navbar = document.getElementById('navbar');
  const toggle = document.getElementById('nav-toggle');
  const menu = document.getElementById('nav-menu');
  const links = document.querySelectorAll('.nav-link');

  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 24);
  });

  if (toggle && menu) {
    toggle.addEventListener('click', () => {
      const open = menu.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
    });

    links.forEach((link) => {
      link.addEventListener('click', () => {
        menu.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });
  }
}

function initTypingEffect() {
  const el = document.getElementById('typed-text');
  if (!el) return;

  const phrases = [
    'Building. Learning. Exploring.',
    'Python & FastAPI Developer.',
    'Clean Web Interfaces.',
    'Continuous Engineering Growth.'
  ];

  let pIndex = 0;
  let cIndex = phrases[0].length;
  let deleting = false;

  function loop() {
    const current = phrases[pIndex];
    cIndex += deleting ? -1 : 1;
    el.textContent = current.substring(0, cIndex);

    let speed = deleting ? 36 : 64;
    if (!deleting && cIndex === current.length) {
      speed = 2200;
      deleting = true;
    } else if (deleting && cIndex === 0) {
      deleting = false;
      pIndex = (pIndex + 1) % phrases.length;
      speed = 380;
    }
    setTimeout(loop, speed);
  }

  setTimeout(() => {
    deleting = true;
    loop();
  }, 2400);
}

function initCodeTabs() {
  const tabs = document.querySelectorAll('.tab-btn');
  const panels = document.querySelectorAll('.code-panel');

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const target = tab.getAttribute('data-tab');
      tabs.forEach((t) => {
        t.classList.remove('active');
        t.setAttribute('aria-selected', 'false');
      });
      panels.forEach((p) => p.classList.remove('active'));

      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');
      const panel = document.getElementById(`tab-${target}`);
      if (panel) panel.classList.add('active');
    });
  });
}

function initScrollReveal() {
  const items = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) {
    items.forEach((i) => i.classList.add('visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  items.forEach((i) => observer.observe(i));
}

async function initGitHubStats() {
  const username = 'sanjai-sanjai07';
  const heroRepos = document.getElementById('hero-gh-repos');
  const reposEl = document.getElementById('gh-repos');
  const followersEl = document.getElementById('gh-followers');
  const starsEl = document.getElementById('gh-stars');
  const statusEl = document.getElementById('gh-sync-status');
  const contribImg = document.getElementById('gh-contrib-img');
  const contribFallback = document.getElementById('gh-contrib-fallback');

  if (contribImg && contribFallback) {
    contribImg.addEventListener('error', () => {
      contribImg.hidden = true;
      contribFallback.hidden = false;
    });
  }

  try {
    const [userRes, reposRes] = await Promise.all([
      fetch(`https://api.github.com/users/${username}`),
      fetch(`https://api.github.com/users/${username}/repos?per_page=100`)
    ]);

    if (!userRes.ok || !reposRes.ok) throw new Error('API limit');

    const user = await userRes.json();
    const repos = await reposRes.json();

    if (typeof user.public_repos === 'number') {
      if (reposEl) reposEl.textContent = user.public_repos;
      if (heroRepos) heroRepos.textContent = user.public_repos;
    }

    if (followersEl && typeof user.followers === 'number') {
      followersEl.textContent = user.followers;
    }

    if (Array.isArray(repos)) {
      const stars = repos.reduce((sum, r) => sum + (r.stargazers_count || 0), 0);
      if (starsEl) starsEl.textContent = stars;

      document.querySelectorAll('.star-pill').forEach((pill) => {
        const name = pill.getAttribute('data-repo');
        const match = repos.find((r) => r.name.toLowerCase() === name.toLowerCase());
        const count = pill.querySelector('.star-count');
        if (match && count) count.textContent = match.stargazers_count;
      });
    }

    if (statusEl) statusEl.textContent = 'Live GitHub API';
  } catch {
    if (reposEl) reposEl.textContent = '3+';
    if (heroRepos) heroRepos.textContent = '3+';
    if (followersEl) followersEl.textContent = 'View';
    if (starsEl) starsEl.textContent = 'View';
    if (statusEl) statusEl.textContent = 'Profile Link';
  }
}

function initCopyEmail() {
  const btn = document.getElementById('copy-email-btn');
  const feedback = document.getElementById('copy-feedback');
  const email = 'sanjai.jo007@gmail.com';
  if (!btn || !feedback) return;

  btn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(email);
      feedback.textContent = `Copied ${email} to clipboard!`;
    } catch {
      feedback.textContent = `Email: ${email}`;
    }
    setTimeout(() => (feedback.textContent = ''), 3500);
  });
}

function setYear() {
  const yearEl = document.getElementById('current-year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();
}
