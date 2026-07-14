const CURATED_REPOS = [
  // CNCF Graduated
  { owner: 'kubernetes', repo: 'kubernetes', foundation: 'CNCF', graduation: 'Graduated', lang: 'go' },
  { owner: 'envoyproxy', repo: 'envoy', foundation: 'CNCF', graduation: 'Graduated', lang: 'cpp' },
  { owner: 'opentelemetry', repo: 'opentelemetry-go', foundation: 'CNCF', graduation: 'Graduated', lang: 'go' },
  { owner: 'jaegertracing', repo: 'jaeger', foundation: 'CNCF', graduation: 'Graduated', lang: 'go' },
  { owner: 'helm', repo: 'helm', foundation: 'CNCF', graduation: 'Graduated', lang: 'go' },
  { owner: 'prometheus', repo: 'prometheus', foundation: 'CNCF', graduation: 'Graduated', lang: 'go' },
  { owner: 'containerd', repo: 'containerd', foundation: 'CNCF', graduation: 'Graduated', lang: 'go' },
  
  // CNCF Incubating
  { owner: 'keycloak', repo: 'keycloak', foundation: 'CNCF', graduation: 'Incubating', lang: 'java' },
  { owner: 'karmada-io', repo: 'karmada', foundation: 'CNCF', graduation: 'Incubating', lang: 'go' },
  { owner: 'argoproj', repo: 'argo-cd', foundation: 'CNCF', graduation: 'Incubating', lang: 'go' },
  { owner: 'dapr', repo: 'dapr', foundation: 'CNCF', graduation: 'Incubating', lang: 'go' },

  // CNCF Sandbox
  { owner: 'perses', repo: 'perses', foundation: 'CNCF', graduation: 'Sandbox', lang: 'ts' },
  { owner: 'kubestellar', repo: 'kubestellar', foundation: 'CNCF', graduation: 'Sandbox', lang: 'go' },
  
  // LF AI & Data
  { owner: 'milvus-io', repo: 'milvus', foundation: 'LF AI', graduation: 'Graduated', lang: 'go' },
];

let allIssues = [];

// Load state from local storage
let githubToken = localStorage.getItem('contribhub_token') || '';
let bookmarks = JSON.parse(localStorage.getItem('contribhub_bookmarks') || '[]');
const defaultFilters = {
  foundation: 'all',
  status: 'all',
  graduation: 'all',
  lang: 'all',
  project: 'all',
  query: ''
};
let filters = { ...defaultFilters, ...JSON.parse(localStorage.getItem('contribhub_filters') || '{}') };

// DOM
const el = {
  grid: document.getElementById('issueGrid'),
  empty: document.getElementById('emptyState'),
  rateLimit: document.getElementById('rateLimit'),
  count: document.getElementById('issuesCount'),
  search: document.getElementById('searchInput'),
  token: document.getElementById('tokenInput'),
  refresh: document.getElementById('refreshBtn'),
  sort: document.getElementById('sortSelect'),
  projectFilter: document.getElementById('projectFilter'),
  statIssues: document.getElementById('statIssues'),
  statProjects: document.getElementById('statProjects'),
  lastUpdate: document.getElementById('lastUpdate'),
};

function setupProjectFilters() {
  const uniqueRepos = [...new Set(allIssues.map(i => i.repo))].sort((a, b) => a.localeCompare(b));
  
  const allHtml = `
    <label class="filter-item ${filters.project === 'all' ? 'active' : ''}" data-filter="project" data-value="all">
      <span class="filter-check"></span> All Projects
    </label>
  `;
  
  const itemsHtml = uniqueRepos.map(repo => `
    <label class="filter-item ${filters.project === repo ? 'active' : ''}" data-filter="project" data-value="${repo}">
      <span class="filter-check"></span> ${repo}
    </label>
  `).join('');
  
  el.projectFilter.innerHTML = allHtml + itemsHtml;
  if (el.statProjects) el.statProjects.textContent = uniqueRepos.length;
}

function restoreFilterUI() {
  el.search.value = filters.query;
  document.querySelectorAll('.filter-group').forEach(group => {
    const type = group.querySelector('.filter-item').getAttribute('data-filter');
    // Projects is dynamically rendered, skip here
    if (type === 'project') return;
    
    group.querySelectorAll('.filter-item').forEach(item => {
      if (item.getAttribute('data-value') === filters[type]) {
        item.classList.add('active');
      } else {
        item.classList.remove('active');
      }
    });
  });
}

function saveFilters() {
  localStorage.setItem('contribhub_filters', JSON.stringify(filters));
}
function saveBookmarks() {
  localStorage.setItem('contribhub_bookmarks', JSON.stringify(bookmarks));
}

function bindEvents() {
  el.token.value = githubToken;
  el.token.addEventListener('change', (e) => {
    githubToken = e.target.value.trim();
    localStorage.setItem('contribhub_token', githubToken);
  });

  el.refresh.addEventListener('click', fetchIssues);

  el.search.addEventListener('input', (e) => {
    filters.query = e.target.value.toLowerCase();
    saveFilters();
    renderIssues();
  });

  el.sort.addEventListener('change', renderIssues);

  // Use event delegation for sidebar filters so dynamic project filters work
  document.querySelectorAll('.filter-group').forEach(group => {
    group.addEventListener('click', (e) => {
      const item = e.target.closest('.filter-item');
      if (!item) return;
      
      const type = item.getAttribute('data-filter');
      const val = item.getAttribute('data-value');
      
      group.querySelectorAll('.filter-item').forEach(el => el.classList.remove('active'));
      item.classList.add('active');
      
      filters[type] = val;
      saveFilters();
      renderIssues();
    });
  });

  // Bookmark delegation
  el.grid.addEventListener('click', (e) => {
    const btn = e.target.closest('.btn-bookmark');
    if (!btn) return;
    
    e.preventDefault(); 
    const id = parseInt(btn.getAttribute('data-id'), 10);
    
    if (bookmarks.includes(id)) {
      bookmarks = bookmarks.filter(b => b !== id);
      btn.classList.remove('saved');
    } else {
      bookmarks.push(id);
      btn.classList.add('saved');
    }
    saveBookmarks();
    
    if (filters.status === 'bookmarked' && !bookmarks.includes(id)) {
      renderIssues();
    }
  });

  // Copy title delegation
  el.grid.addEventListener('click', async (e) => {
    const btn = e.target.closest('.btn-copy-title');
    if (!btn) return;
    
    e.preventDefault();
    e.stopPropagation();
    const title = btn.getAttribute('data-title');
    try {
      await navigator.clipboard.writeText(title);
      btn.classList.add('copied');
      setTimeout(() => btn.classList.remove('copied'), 1500);
    } catch {
      // Fallback for older browsers
      const ta = document.createElement('textarea');
      ta.value = title;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      btn.classList.add('copied');
      setTimeout(() => btn.classList.remove('copied'), 1500);
    }
  });
}

async function fetchIssues() {
  el.refresh.classList.add('spinning');
  el.rateLimit.style.display = 'none';
  el.grid.innerHTML = Array(6).fill('<div class="skeleton-card"></div>').join('');
  
  const headers = { 'Accept': 'application/vnd.github.v3+json' };
  if (githubToken) headers['Authorization'] = `token ${githubToken}`;

  try {
    const promises = [];
    
    // 1. Fetch curated CNCF/LF repos
    const chunks = [];
    for (let i = 0; i < CURATED_REPOS.length; i += 4) {
      chunks.push(CURATED_REPOS.slice(i, i + 4));
    }
    for (const chunk of chunks) {
      const reposStr = chunk.map(r => `repo:${r.owner}/${r.repo}`).join(' ');
      const q = encodeURIComponent(`is:issue is:open label:"good first issue" ${reposStr}`);
      promises.push(fetch(`https://api.github.com/search/issues?q=${q}&sort=created&order=desc&per_page=30`, { headers }).then(r => r.json()));
    }

    // 2. Fetch Top GitHub global projects (stars > 5000)
    const globalQ = encodeURIComponent(`is:issue is:open label:"good first issue" stars:>5000`);
    promises.push(fetch(`https://api.github.com/search/issues?q=${globalQ}&sort=created&order=desc&per_page=60`, { headers }).then(r => r.json()));

    const results = await Promise.all(promises);
    
    if (results.some(r => r.message && r.message.includes("API rate limit"))) {
      el.rateLimit.style.display = 'flex';
      throw new Error("Rate limit exceeded");
    }
    
    let combined = [];
    results.forEach(res => {
      if (res.items) combined = combined.concat(res.items);
    });
    
    const uniqueIssues = Array.from(new Map(combined.map(item => [item.id, item])).values());
    
    allIssues = uniqueIssues.map(issue => {
      const repoUrlParts = issue.repository_url.split('/');
      const repoOwner = repoUrlParts[repoUrlParts.length - 2];
      const repoName = repoUrlParts[repoUrlParts.length - 1];
      
      const curatedMeta = CURATED_REPOS.find(r => r.owner.toLowerCase() === repoOwner.toLowerCase() && r.repo.toLowerCase() === repoName.toLowerCase());
      
      const isTaken = issue.assignee !== null || issue.comments >= 5;

      // Guess language from labels for non-curated repos
      let lang = curatedMeta ? curatedMeta.lang : null;
      if (!lang) {
        const lbls = issue.labels.map(l => l.name.toLowerCase());
        if (lbls.some(l => l.includes('javascript') || l.includes('js') || l.includes('node') || l.includes('react'))) lang = 'js';
        else if (lbls.some(l => l.includes('typescript') || l.includes('ts'))) lang = 'ts';
        else if (lbls.some(l => l.includes('python') || l.includes('py'))) lang = 'python';
        else if (lbls.some(l => l.includes('go') || l.includes('golang'))) lang = 'go';
        else if (lbls.some(l => l.includes('java') && !l.includes('javascript'))) lang = 'java';
        else if (lbls.some(l => l.includes('c++') || l.includes('cpp'))) lang = 'cpp';
        else if (lbls.some(l => l.includes('rust'))) lang = 'rust';
      }

      return {
        id: issue.id,
        title: issue.title,
        url: issue.html_url,
        number: issue.number,
        createdAt: new Date(issue.created_at),
        comments: issue.comments,
        labels: issue.labels.map(l => l.name),
        state: issue.state,
        hasPrs: isTaken, 
        repo: repoName,
        owner: repoOwner,
        foundation: curatedMeta ? curatedMeta.foundation : 'GitHub',
        graduation: curatedMeta ? curatedMeta.graduation : 'Top Project',
        lang: lang,
        avatar: `https://github.com/${repoOwner}.png?size=64`
      };
    });

    if (el.statIssues) el.statIssues.textContent = allIssues.length;
    
    const now = new Date();
    el.lastUpdate.textContent = `Last Refreshed: ${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
    
    setupProjectFilters();
    renderIssues();
    
  } catch (err) {
    console.error("Failed to fetch issues:", err);
    el.grid.innerHTML = '';
  } finally {
    el.refresh.classList.remove('spinning');
  }
}

function timeAgo(date) {
  const seconds = Math.floor((new Date() - date) / 1000);
  let interval = seconds / 31536000;
  if (interval > 1) return Math.floor(interval) + " years ago";
  interval = seconds / 2592000;
  if (interval > 1) return Math.floor(interval) + " months ago";
  interval = seconds / 86400;
  if (interval > 1) return Math.floor(interval) + " days ago";
  interval = seconds / 3600;
  if (interval > 1) return Math.floor(interval) + " hours ago";
  interval = seconds / 60;
  if (interval > 1) return Math.floor(interval) + " mins ago";
  return Math.floor(seconds) + " secs ago";
}

function getBadgeHtml(grad) {
  if (grad === 'Graduated') return `<span class="badge badge-graduated">Graduated</span>`;
  if (grad === 'Incubating') return `<span class="badge badge-incubating">Incubating</span>`;
  if (grad === 'Sandbox') return `<span class="badge badge-sandbox">Sandbox</span>`;
  if (grad === 'Top Project') return `<span class="badge badge-github">Top GitHub</span>`;
  return '';
}

function renderIssues() {
  let filtered = allIssues.filter(issue => {
    if (filters.foundation !== 'all' && issue.foundation !== filters.foundation) return false;
    if (filters.graduation !== 'all' && issue.graduation !== filters.graduation) return false;
    if (filters.project !== 'all' && issue.repo !== filters.project) return false;
    if (filters.lang !== 'all' && issue.lang !== filters.lang) return false;
    
    if (filters.status === 'available' && issue.hasPrs) return false;
    if (filters.status === 'linked' && !issue.hasPrs) return false;
    if (filters.status === 'bookmarked' && !bookmarks.includes(issue.id)) return false;
    
    if (filters.query) {
      const q = filters.query;
      return issue.title.toLowerCase().includes(q) || issue.repo.toLowerCase().includes(q);
    }
    
    return true;
  });

  const sort = el.sort.value;
  filtered.sort((a, b) => {
    if (sort === 'newest') return b.createdAt - a.createdAt;
    if (sort === 'oldest') return a.createdAt - b.createdAt;
    if (sort === 'comments') return b.comments - a.comments;
    return 0;
  });

  el.count.innerHTML = `Showing <strong>${filtered.length}</strong> issues`;

  if (filtered.length === 0) {
    el.grid.style.display = 'none';
    el.empty.style.display = 'block';
    return;
  }

  el.grid.style.display = 'grid';
  el.empty.style.display = 'none';

  const html = filtered.map(issue => {
    const isSaved = bookmarks.includes(issue.id);
    return `
      <a href="${issue.url}" target="_blank" class="issue-card">
        
        <button class="btn-bookmark ${isSaved ? 'saved' : ''}" data-id="${issue.id}" title="${isSaved ? 'Remove bookmark' : 'Bookmark this issue'}">
          <svg width="18" height="18" viewBox="0 0 24 24"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path></svg>
        </button>

        <div class="card-top">
          <div class="card-project">
            <div class="project-avatar">
              <img src="${issue.avatar}" alt="${issue.repo}" />
            </div>
            <div class="project-meta">
              <div class="project-name">${issue.repo} <span style="color:var(--text-3); font-weight:500;">#${issue.number}</span></div>
              <div class="project-foundation">${issue.foundation}</div>
            </div>
          </div>
          <div class="card-badges" style="margin-right: 32px;">
            ${getBadgeHtml(issue.graduation)}
          </div>
        </div>
        
        <h3 class="card-title">${issue.title}</h3>
        <button class="btn-copy-title" data-title="${issue.title.replace(/"/g, '&quot;')}" title="Copy issue title">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
        </button>
        
        <div class="card-tags">
          ${issue.lang ? `<span class="tag tag-${issue.lang}">${issue.lang}</span>` : ''}
          ${issue.labels.slice(0, 3).map(l => `<span class="tag" style="background:#E0E0E0; border-color:#000;">${l}</span>`).join('')}
        </div>
        
        <div class="card-footer">
          <div class="card-meta">
            <div class="card-meta-item">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
              ${timeAgo(issue.createdAt)}
            </div>
            ${issue.comments > 0 ? `
            <div class="card-meta-item">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>
              ${issue.comments}
            </div>` : ''}
          </div>
          
          ${issue.hasPrs 
            ? `<div class="linked-pr-badge"><span class="dot dot-orange"></span> Has PRs / Taken</div>`
            : `<div class="open-badge"><span class="dot dot-green"></span> Available</div>`
          }
        </div>
      </a>
    `;
  }).join('');

  el.grid.innerHTML = html;
}

restoreFilterUI();
bindEvents();
fetchIssues();
