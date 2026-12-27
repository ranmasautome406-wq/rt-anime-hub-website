
const $ = (s) => document.querySelector(s);

const state = { anime: [], filtered: [] };

$('#year').textContent = new Date().getFullYear();

function esc(v = '') {
  return String(v).replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;',
    '"': '&quot;', "'": '&#39;'
  }[c]));
}

function normalize(item) {
  const relations = item.anime_genres || [];

  const genres = Array.isArray(item.genres)
    ? item.genres
    : relations.map(x => x.genres?.name).filter(Boolean);

  return {
    id: item.id,
    title: item.title || item.name || 'Untitled',
    poster: item.poster_url || item.image_url || '',
    synopsis: item.synopsis || item.description || '',
    genres,
    status: item.airing_status || item.status || 'Unknown',
    episodes: (item.episodes || []).map(ep => ({
      number: ep.episode_number ?? ep.number,
      title: ep.title || '',
      official_url: ep.official_url || '',
      own_video_url: ep.own_video_url || '',
      telegram_post_url: ep.telegram_post_url || ''
    })),
    official_url: item.official_url || '',
    telegram_post_url: item.telegram_post_url || ''
  };
}

async function loadCatalog() {
  const config = window.RT_CONFIG || {};
  const url = config.SUPABASE_URL;
  const key = config.SUPABASE_KEY;

  if (!url || !key || key === 'YOUR_PUBLISHABLE_KEY') {
    console.warn('Supabase configuration is missing.');
    return;
  }

  const endpoint =
    `${url.replace(/\/$/, '')}/rest/v1/anime` +
    '?select=*,anime_genres(genres(*)),episodes(*)' +
    '&publication_status=eq.published' +
    '&order=title.asc';

  try {
    const res = await fetch(endpoint, {
      headers: {
        apikey: key,
        Authorization: `Bearer ${key}`
      }
    });

    if (!res.ok) {
      const message = await res.text();
      throw new Error(`Supabase error ${res.status}: ${message}`);
    }

    const data = await res.json();

    state.anime = data.map(normalize);
    render();

  } catch (error) {
    console.error('Catalog loading failed:', error);
  }
}

function render() {
  const q = $('#search').value.trim().toLowerCase();
  const g = $('#genre').value;
  const s = $('#status').value;

  state.filtered = state.anime.filter(a =>
    (!q || a.title.toLowerCase().includes(q)) &&
    (!g || a.genres.includes(g)) &&
    (!s || a.status === s)
  );

  $('#anime-count').textContent = state.anime.length;
  $('#result-count').textContent = `${state.filtered.length} titles`;

  const grid = $('#catalog-grid');

  if (!state.filtered.length) {
    grid.innerHTML = `
      <div class="empty">
        <div class="empty-icon">✧</div>
        <h3>${state.anime.length ? 'No matching anime' : 'Your anime library starts here'}</h3>
        <p>${state.anime.length
          ? 'Try another title or filter.'
          : 'No published anime found in the database yet.'}</p>
      </div>`;
    return;
  }

  grid.innerHTML = state.filtered.map((a, i) => `
    <article class="anime-card" data-index="${i}" tabindex="0">
      <div class="poster">
        ${a.poster
          ? `<img src="${esc(a.poster)}" alt="${esc(a.title)} poster"
             loading="lazy" onerror="this.parentElement.textContent='✧'">`
          : '✧'}
      </div>
      <div class="card-info">
        <h3>${esc(a.title)}</h3>
        <div class="tags">
          <span class="tag">${esc(a.status)}</span>
          ${a.genres.slice(0, 2).map(x =>
            `<span class="tag">${esc(x)}</span>`
          ).join('')}
        </div>
      </div>
    </article>
  `).join('');

  grid.querySelectorAll('.anime-card').forEach(card => {
    const open = () =>
      showDetails(state.filtered[Number(card.dataset.index)]);

    card.addEventListener('click', open);

    card.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        open();
      }
    });
  });
}

function showDetails(a) {
  const episodes = a.episodes.map((ep, i) => {
    const links = [
      ep.official_url && ['Official streaming', ep.official_url],
      ep.own_video_url && ['RT Anime Hub video', ep.own_video_url],
      ep.telegram_post_url && ['Telegram original post', ep.telegram_post_url]
    ].filter(Boolean);

    return `
      <div class="link-row">
        <span>Episode ${esc(ep.number ?? i + 1)}</span>
        <span>
          ${links.map(([label, url]) =>
            `<a href="${esc(url)}" target="_blank" rel="noopener">${esc(label)} ↗</a>`
          ).join(' · ') || 'No links added'}
        </span>
      </div>`;
  }).join('');

  const general = [
    a.official_url && ['Official page', a.official_url],
    a.telegram_post_url && ['Telegram original post', a.telegram_post_url]
  ].filter(Boolean);

  $('#modal-content').innerHTML = `
    <p class="eyebrow">ANIME DETAILS</p>
    <h2 class="detail-title">${esc(a.title)}</h2>

    <div class="tags">
      ${[a.status, ...a.genres].map(t =>
        `<span class="tag">${esc(t)}</span>`
      ).join('')}
    </div>

    <p class="detail-desc">
      ${esc(a.synopsis || 'No synopsis added yet.')}
    </p>

    ${general.length ? `
      <div class="link-list">
        ${general.map(([label, url]) => `
          <div class="link-row">
            <span>${esc(label)}</span>
            <a href="${esc(url)}" target="_blank" rel="noopener">Open ↗</a>
          </div>
        `).join('')}
      </div>` : ''}

    <h3>Episodes</h3>
    <div class="link-list">
      ${episodes || '<p class="muted">No episodes added yet.</p>'}
    </div>

    <p class="notice">
      RT Anime Hub links to official sources and hosts only
      content with appropriate distribution rights.
    </p>
  `;

  $('#modal').hidden = false;
}

$('#search').addEventListener('input', render);
$('#genre').addEventListener('change', render);
$('#status').addEventListener('change', render);

$('#close-modal').addEventListener('click', () => {
  $('#modal').hidden = true;
});

$('#modal').addEventListener('click', e => {
  if (e.target.id === 'modal') {
    $('#modal').hidden = true;
  }
});

loadCatalog();
