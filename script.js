/* ==========================================================================
   Sanjai — Portfolio Interactive Scripts
   Vanilla JavaScript: Navigation, Typing Effect, Code Tabs, Scroll Reveal,
   and Live GitHub Public API Integration with Graceful Fallbacks.
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initTypingEffect();
  initCodeEditorTabs();
  initScrollReveal();
  initGitHubActivity();
  initCopyEmail();
  setCurrentYear();
});

/**
 * 1. Sticky Navbar & Mobile Navigation Toggle
 */
function initNavbar() {
  const navbar = document.getElementById('navbar');
  const navToggle = document.getElementById('nav-toggle');
  const navMenu = document.getElementById('nav-menu');
  const navLinks = document.querySelectorAll('.nav-link');

  // Add glass backdrop when page scrolls
  window.addEventListener('scroll', () => {
    if (window.scrollY > 24) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  });

  // Toggle mobile drawer
  if (navToggle && navMenu) {
    navToggle.addEventListener('click', () => {
      const isOpen = navMenu.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
    });

    // Close drawer when any navigation link is clicked
    navLinks.forEach((link) => {
      link.addEventListener('click', () => {
        navMenu.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }
}

/**
 * 2. Hero Animated Typing Effect
 * Cycles smoothly through Sanjai's developer mindset phrases.
 */
function initTypingEffect() {
  const typedElement = document.getElementById('typed-text');
  if (!typedElement) return;

  const phrases = [
    'Building. Learning. Exploring.',
    'Writing clean Python & FastAPI code.',
    'Crafting responsive web experiences.',
    'Growing through practical projects.'
  ];

  let phraseIndex = 0;
  let charIndex = phrases[0].length;
  let isDeleting = false;

  function typeLoop() {
    const currentPhrase = phrases[phraseIndex];

    if (isDeleting) {
      charIndex--;
    } else {
      charIndex++;
    }

    typedElement.textContent = currentPhrase.substring(0, charIndex);

    let delay = isDeleting ? 38 : 68;

    if (!isDeleting && charIndex === currentPhrase.length) {
      delay = 2200; // Pause at complete phrase
      isDeleting = true;
    } else if (isDeleting && charIndex === 0) {
      isDeleting = false;
      phraseIndex = (phraseIndex + 1) % phrases.length;
      delay = 400;
    }

    setTimeout(typeLoop, delay);
  }

  // Start cycling after initial pause so first impression shows full tagline
  setTimeout(() => {
    isDeleting = true;
    typeLoop();
  }, 2400);
}

/**
 * 3. Interactive Hero Code-Editor File Tabs
 */
function initCodeEditorTabs() {
  const tabButtons = document.querySelectorAll('.tab-btn');
  const codePanels = document.querySelectorAll('.code-panel');
  const langIndicator = document.getElementById('code-lang-indicator');

  tabButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetTab = btn.getAttribute('data-tab');

      tabButtons.forEach((b) => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });

      codePanels.forEach((panel) => {
        panel.classList.remove('active');
      });

      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');

      const activePanel = document.getElementById(`tab-${targetTab}`);
      if (activePanel) {
        activePanel.classList.add('active');
      }

      if (langIndicator) {
        langIndicator.textContent = targetTab.endsWith('.py') ? 'Python 3' : 'JSON';
      }
    });
  });
}

/**
 * 4. Subtle Scroll-Reveal Animations via IntersectionObserver
 */
function initScrollReveal() {
  const revealElements = document.querySelectorAll('.reveal');

  if (!('IntersectionObserver' in window)) {
    revealElements.forEach((el) => el.classList.add('visible'));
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

  revealElements.forEach((el) => observer.observe(el));
}

/**
 * 5. Live GitHub Public API Integration with Graceful Fallbacks
 * Fetches public repo count, followers, and total stars for @sanjai-sanjai07.
 */
async function initGitHubActivity() {
  const username = 'sanjai-sanjai07';
  const reposEl = document.getElementById('gh-repos');
  const followersEl = document.getElementById('gh-followers');
  const starsEl = document.getElementById('gh-stars');
  const statusEl = document.getElementById('gh-sync-status');
  const contribImg = document.getElementById('gh-contrib-img');
  const contribFallback = document.getElementById('gh-contrib-fallback');

  // Handle contribution chart image load failure gracefully
  if (contribImg && contribFallback) {
    contribImg.addEventListener('error', () => {
      contribImg.hidden = true;
      contribFallback.hidden = false;
    });
  }

  try {
    const [userResponse, reposResponse] = await Promise.all([
      fetch(`https://api.github.com/users/${username}`),
      fetch(`https://api.github.com/users/${username}/repos?per_page=100`)
    ]);

    if (!userResponse.ok || !reposResponse.ok) {
      throw new Error('GitHub API rate limit or network response error');
    }

    const userData = await userResponse.json();
    const reposData = await reposResponse.json();

    // Update profile metrics from live GitHub API
    if (reposEl && typeof userData.public_repos === 'number') {
      reposEl.textContent = userData.public_repos;
    }

    if (followersEl && typeof userData.followers === 'number') {
      followersEl.textContent = userData.followers;
    }

    // Sum stargazers across public repositories & update individual project cards
    if (Array.isArray(reposData)) {
      const totalStars = reposData.reduce(
        (sum, repo) => sum + (repo.stargazers_count || 0),
        0
      );

      if (starsEl) {
        starsEl.textContent = totalStars;
      }

      // Update star badges on matching project cards
      const starBadges = document.querySelectorAll('.repo-star-badge');
      starBadges.forEach((badge) => {
        const repoName = badge.getAttribute('data-repo');
        const matchedRepo = reposData.find(
          (r) => r.name.toLowerCase() === repoName.toLowerCase()
        );
        const countSpan = badge.querySelector('.star-count');
        if (matchedRepo && countSpan) {
          countSpan.textContent = matchedRepo.stargazers_count;
        }
      });
    }

    if (statusEl) {
      statusEl.textContent = 'Live via GitHub API';
    }
  } catch (error) {
    // Graceful fallback: never fabricate numbers if API is unreachable
    if (reposEl) reposEl.textContent = '3+';
    if (followersEl) followersEl.textContent = 'GitHub';
    if (starsEl) starsEl.textContent = 'View Profile';
    if (statusEl) {
      statusEl.textContent = 'Showing cached profile links';
    }
  }
}

/**
 * 6. One-Click Email Copy Helper
 */
function initCopyEmail() {
  const copyBtn = document.getElementById('copy-email-btn');
  const feedbackEl = document.getElementById('copy-feedback');
  const email = 'sanjai.jo007@gmail.com';

  if (!copyBtn || !feedbackEl) return;

  copyBtn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(email);
      feedbackEl.textContent = `Copied ${email} to clipboard!`;
    } catch {
      feedbackEl.textContent = `Email: ${email}`;
    }

    setTimeout(() => {
      feedbackEl.textContent = '';
    }, 3500);
  });
}

/**
 * 7. Dynamic Footer Year
 */
function setCurrentYear() {
  const yearEl = document.getElementById('current-year');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }
}
