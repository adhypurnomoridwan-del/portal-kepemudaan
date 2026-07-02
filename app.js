/**
 * app.js — Portal Kepemudaan Indonesia Documentation Site
 * Handles: markdown loading, navigation, dark mode, search, copy buttons
 */

// ─── State ───────────────────────────────────────────────────────────────────
const state = {
  currentDoc: 'system-document.md',
  theme: localStorage.getItem('theme') || 'dark',
  sidebarOpen: false,
  headings: [],
};

// ─── DOM References ───────────────────────────────────────────────────────────
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

const elLoading   = $('#loading-state');
const elDocHeader = $('#doc-header');
const elDocTitle  = $('#doc-title');
const elDocMeta   = $('#doc-meta');
const elDocIcon   = $('#doc-icon');
const elStatSect  = $('#stat-sections');
const elStatWords = $('#stat-words');
const elMarkdown  = $('#markdown-body');
const elNav       = $('#sidebar-nav');
const elSearch    = $('#search-input');
const elBackTop   = $('#back-to-top');
const elThemeBtn  = $('#theme-toggle');
const elSunIcon   = $('#icon-sun');
const elMoonIcon  = $('#icon-moon');
const elSidebar   = $('#sidebar');
const elSidebarToggle = $('#sidebar-toggle');

// ─── Document Metadata ────────────────────────────────────────────────────────
const DOC_META = {
  'system-document.md': {
    icon: '📋',
    title: 'System Documentation',
    meta: 'Portal Kepemudaan Indonesia · Versi 1.0 · System Requirements & API',
  },
  'system-design.md': {
    icon: '🏗️',
    title: 'System Design',
    meta: 'Portal Kepemudaan Indonesia · Versi 1.0 · Arsitektur & Desain Teknis',
  },
};

// ─── marked.js Configuration ─────────────────────────────────────────────────
marked.setOptions({
  gfm: true,
  breaks: true,
  headerIds: true,
  mangle: false,
});

// ─── Theme ────────────────────────────────────────────────────────────────────
function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem('theme', theme);
  state.theme = theme;
  if (theme === 'dark') {
    elSunIcon.style.display = 'none';
    elMoonIcon.style.display = 'block';
  } else {
    elSunIcon.style.display = 'block';
    elMoonIcon.style.display = 'none';
  }
}

elThemeBtn.addEventListener('click', () => {
  applyTheme(state.theme === 'dark' ? 'light' : 'dark');
});

// ─── Sidebar Toggle (mobile) ──────────────────────────────────────────────────
elSidebarToggle.addEventListener('click', () => {
  state.sidebarOpen = !state.sidebarOpen;
  elSidebar.classList.toggle('open', state.sidebarOpen);
});

// Close sidebar on outside click (mobile)
document.addEventListener('click', (e) => {
  if (
    state.sidebarOpen &&
    !elSidebar.contains(e.target) &&
    !elSidebarToggle.contains(e.target)
  ) {
    state.sidebarOpen = false;
    elSidebar.classList.remove('open');
  }
});

// ─── Fetch & Render Markdown ──────────────────────────────────────────────────
async function loadDoc(filename) {
  // Show loading
  elLoading.style.display = 'flex';
  elDocHeader.style.display = 'none';
  elMarkdown.style.display = 'none';

  try {
    const res = await fetch(filename + '?v=' + Date.now());
    if (!res.ok) throw new Error('File not found');
    const raw = await res.text();

    // Render markdown
    const html = marked.parse(raw);
    elMarkdown.innerHTML = html;

    // Post-process: wrap pre elements with copy button
    addCopyButtons();

    // Extract headings for nav
    buildSidebarNav(elMarkdown);

    // Stats
    const words = raw.split(/\s+/).filter(Boolean).length;
    const sections = elMarkdown.querySelectorAll('h1, h2').length;
    elStatSect.textContent = sections;
    elStatWords.textContent = words.toLocaleString('id-ID');

    // Doc header meta
    const meta = DOC_META[filename] || {};
    elDocIcon.textContent = meta.icon || '📄';
    elDocTitle.textContent = meta.title || filename;
    elDocMeta.textContent = meta.meta || '';

    // Show content
    elLoading.style.display = 'none';
    elDocHeader.style.display = 'block';
    elMarkdown.style.display = 'block';

    // Scroll to top
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;

    // Activate first nav item
    highlightNavOnScroll();

  } catch (err) {
    elLoading.innerHTML = `
      <div style="text-align:center;color:var(--text-muted)">
        <div style="font-size:48px;margin-bottom:16px">⚠️</div>
        <p style="font-size:15px;font-weight:600;color:var(--text-primary)">Gagal memuat dokumen</p>
        <p style="font-size:13px;margin-top:6px">${err.message}</p>
        <p style="font-size:12px;margin-top:12px;color:var(--text-muted)">
          Pastikan file <code>${filename}</code> ada di direktori yang sama dengan index.html
        </p>
      </div>
    `;
  }
}

// ─── Sidebar Navigation Builder ───────────────────────────────────────────────
function buildSidebarNav(container) {
  const headings = container.querySelectorAll('h1, h2, h3');
  elNav.innerHTML = '';
  state.headings = [];

  // Give headings IDs if not set
  headings.forEach((h, i) => {
    if (!h.id) {
      h.id = 'heading-' + i;
    }
    state.headings.push(h);

    const item = document.createElement('a');
    item.href = '#' + h.id;
    item.className = 'nav-item' + (h.tagName === 'H3' ? ' sub' : '');
    item.dataset.target = h.id;

    // Extract number prefix if exists
    const match = h.textContent.match(/^(\d+)\.\s+(.*)/);
    if (match && h.tagName !== 'H3') {
      const num = document.createElement('span');
      num.className = 'nav-num';
      num.textContent = match[1];
      item.appendChild(num);
      item.appendChild(document.createTextNode(match[2]));
    } else {
      item.textContent = h.textContent.trim();
    }

    item.addEventListener('click', (e) => {
      e.preventDefault();
      h.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setActiveNav(item);

      // Close sidebar on mobile
      if (window.innerWidth <= 768) {
        state.sidebarOpen = false;
        elSidebar.classList.remove('open');
      }
    });

    elNav.appendChild(item);
  });
}

function setActiveNav(activeItem) {
  $$('.nav-item').forEach(n => n.classList.remove('active'));
  if (activeItem) activeItem.classList.add('active');
}

function highlightNavOnScroll() {
  const scrollY = window.scrollY + 120;
  let current = null;

  state.headings.forEach(h => {
    if (h.offsetTop <= scrollY) current = h;
  });

  if (current) {
    const navItem = elNav.querySelector(`[data-target="${current.id}"]`);
    setActiveNav(navItem);

    // Scroll nav item into view
    if (navItem) {
      navItem.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  }
}

window.addEventListener('scroll', highlightNavOnScroll, { passive: true });

// ─── Back to Top ─────────────────────────────────────────────────────────────
window.addEventListener('scroll', () => {
  elBackTop.classList.toggle('visible', window.scrollY > 400);
}, { passive: true });

elBackTop.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

// ─── Doc Tab Switcher ─────────────────────────────────────────────────────────
$$('.doc-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    $$('.doc-tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    state.currentDoc = tab.dataset.doc;
    loadDoc(state.currentDoc);
  });
});

// ─── Search ───────────────────────────────────────────────────────────────────
let searchTimeout;

elSearch.addEventListener('input', (e) => {
  clearTimeout(searchTimeout);
  searchTimeout = setTimeout(() => {
    const query = e.target.value.trim().toLowerCase();
    filterNav(query);
    if (query.length >= 2) {
      highlightText(elMarkdown, query);
    } else {
      clearHighlights(elMarkdown);
    }
  }, 200);
});

function filterNav(query) {
  $$('.nav-item').forEach(item => {
    const text = item.textContent.toLowerCase();
    item.style.display = !query || text.includes(query) ? '' : 'none';
  });
}

function highlightText(container, query) {
  clearHighlights(container);
  if (!query) return;

  const walker = document.createTreeWalker(
    container,
    NodeFilter.SHOW_TEXT,
    {
      acceptNode(node) {
        // Skip code and pre
        const parent = node.parentElement;
        if (parent.closest('pre') || parent.closest('code')) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    }
  );

  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);

  const regex = new RegExp(`(${escapeRegex(query)})`, 'gi');
  nodes.forEach(node => {
    if (!regex.test(node.textContent)) return;
    const span = document.createElement('span');
    span.innerHTML = node.textContent.replace(regex, '<mark class="highlight">$1</mark>');
    node.parentNode.replaceChild(span, node);
  });
}

function clearHighlights(container) {
  container.querySelectorAll('mark.highlight').forEach(mark => {
    const parent = mark.parentNode;
    parent.replaceChild(document.createTextNode(mark.textContent), mark);
    parent.normalize();
  });
}

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// ─── Copy Button for Code Blocks ─────────────────────────────────────────────
function addCopyButtons() {
  elMarkdown.querySelectorAll('pre').forEach(pre => {
    const wrapper = document.createElement('div');
    wrapper.className = 'code-wrapper';
    pre.parentNode.insertBefore(wrapper, pre);
    wrapper.appendChild(pre);

    const btn = document.createElement('button');
    btn.className = 'copy-btn';
    btn.textContent = 'Copy';
    btn.addEventListener('click', () => {
      const code = pre.querySelector('code')?.textContent || pre.textContent;
      navigator.clipboard.writeText(code).then(() => {
        btn.textContent = 'Copied!';
        btn.classList.add('copied');
        setTimeout(() => {
          btn.textContent = 'Copy';
          btn.classList.remove('copied');
        }, 2000);
      });
    });

    wrapper.appendChild(btn);
  });
}

// ─── Keyboard Shortcuts ───────────────────────────────────────────────────────
document.addEventListener('keydown', (e) => {
  // Ctrl+K or / to focus search
  if ((e.ctrlKey && e.key === 'k') || (e.key === '/' && document.activeElement !== elSearch)) {
    e.preventDefault();
    elSearch.focus();
    elSearch.select();
  }
  // Escape to clear search
  if (e.key === 'Escape' && document.activeElement === elSearch) {
    elSearch.value = '';
    elSearch.blur();
    filterNav('');
    clearHighlights(elMarkdown);
  }
});

// ─── Initialize ───────────────────────────────────────────────────────────────
(function init() {
  applyTheme(state.theme);
  loadDoc(state.currentDoc);
})();
