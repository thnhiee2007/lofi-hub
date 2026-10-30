/* ════════════════════════════════════════
   LOFI HUB — script.js
════════════════════════════════════════ */

/* ════════════════════════════════════════
   AUTH — Elements
════════════════════════════════════════ */
const overlay      = document.getElementById('modalOverlay');
const modal        = document.getElementById('authModal');
const modalClose   = document.getElementById('modalClose');
const modalAlert   = document.getElementById('modalAlert');
const tabs         = document.querySelectorAll('.modal-tab');
const formLogin    = document.getElementById('formLogin');
const formRegister = document.getElementById('formRegister');
const openLoginBtn = document.getElementById('openLogin');
const openRegBtn   = document.getElementById('openRegister');
const btnLogin     = document.getElementById('btnLogin');
const btnRegister  = document.getElementById('btnRegister');
const btnLogout    = document.getElementById('btnLogout');
const guestButtons = document.getElementById('guestButtons');
const userButton   = document.getElementById('userButton');
const userBtn      = document.getElementById('userBtn');
const userMenu     = document.getElementById('userMenu');

/* ════════════════════════════════════════
   AUTH — Modal
════════════════════════════════════════ */
function openModal(tab = 'login') {
  overlay.classList.add('show');
  modal.classList.add('show');
  if (typeof modalPl !== 'undefined') modalPl.classList.remove('show');
  switchTab(tab);
  clearAlert();
}
function closeModal() {
  overlay.classList.remove('show');
  modal.classList.remove('show');
  if (typeof modalPl !== 'undefined') modalPl.classList.remove('show');
}
openLoginBtn?.addEventListener('click', () => openModal('login'));
openRegBtn  ?.addEventListener('click', () => openModal('register'));
modalClose  ?.addEventListener('click', closeModal);
overlay     ?.addEventListener('click', () => { closeModal(); closeContextMenu(); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { closeModal(); closeContextMenu(); }
});

function switchTab(tab) {
  tabs.forEach(t => t.classList.toggle('active', t.dataset.tab === tab));
  formLogin   .classList.toggle('hidden', tab !== 'login');
  formRegister.classList.toggle('hidden', tab !== 'register');
  clearAlert();
}
tabs.forEach(t => t.addEventListener('click', () => switchTab(t.dataset.tab)));
document.querySelectorAll('.modal-switch a').forEach(link => {
  link.addEventListener('click', e => { e.preventDefault(); switchTab(link.dataset.tab); });
});

function showAlert(msg, type = 'error') {
  modalAlert.textContent = msg;
  modalAlert.className   = `modal-alert ${type}`;
}
function clearAlert() {
  modalAlert.textContent = '';
  modalAlert.className   = 'modal-alert';
}

document.querySelectorAll('.toggle-pw').forEach(btn => {
  btn.addEventListener('click', () => {
    const input = document.getElementById(btn.dataset.target);
    input.type  = input.type === 'password' ? 'text' : 'password';
  });
});

/* ════════════════════════════════════════
   API HELPER
════════════════════════════════════════ */
async function callAPI(url, body) {
  const res = await fetch(url, {
    method: 'POST', credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  return res.json();
}
function isLoggedIn() {
  return guestButtons.classList.contains('hidden');
}

/* ════════════════════════════════════════
   AUTH — Login / Register / Logout
════════════════════════════════════════ */
btnLogin.addEventListener('click', async () => {
  const email    = document.getElementById('loginEmail').value.trim();
  const password = document.getElementById('loginPassword').value;
  if (!email || !password) { showAlert('Please fill in all fields.'); return; }
  setLoading(btnLogin, 'spinnerLogin', true);
  clearAlert();
  try {
    const data = await callAPI('auth/login.php', { email, password });
    if (data.success) { closeModal(); setUserUI(data.user); }
    else showAlert(data.message);
  } catch { showAlert('Cannot connect to server.'); }
  finally  { setLoading(btnLogin, 'spinnerLogin', false); }
});

btnRegister.addEventListener('click', async () => {
  const username = document.getElementById('regUsername').value.trim();
  const email    = document.getElementById('regEmail').value.trim();
  const password = document.getElementById('regPassword').value;
  if (!username || !email || !password) { showAlert('Please fill in all fields.'); return; }
  if (password.length < 6) { showAlert('Password must be at least 6 characters.'); return; }
  setLoading(btnRegister, 'spinnerRegister', true);
  clearAlert();
  try {
    const data = await callAPI('auth/register.php', { username, email, password });
    if (data.success) {
      showAlert('Account created! Welcome 🎵', 'success');
      setTimeout(() => { closeModal(); setUserUI(data.user); }, 1200);
    } else showAlert(data.message);
  } catch { showAlert('Cannot connect to server.'); }
  finally  { setLoading(btnRegister, 'spinnerRegister', false); }
});

btnLogout.addEventListener('click', async () => {
  await callAPI('auth/logout.php', {});
  clearUserUI();
  userMenu.classList.remove('show');
});

userBtn?.addEventListener('click', e => { e.stopPropagation(); userMenu.classList.toggle('show'); });
document.addEventListener('click', () => userMenu.classList.remove('show'));

async function setUserUI(user) {
  guestButtons.classList.add('hidden');
  userButton.classList.remove('hidden');
  const initial = user.username.charAt(0).toUpperCase();
  document.getElementById('userNameDisplay').textContent = user.username;
  document.getElementById('userAvatarSm').textContent    = initial;
  document.getElementById('userAvatar').textContent      = initial;
  document.getElementById('userMenuName').textContent    = user.username;
  document.getElementById('userMenuEmail').textContent   = user.email;
  await Promise.all([loadMyPlaylists(), loadFavorites()]);
}

function clearUserUI() {
  guestButtons.classList.remove('hidden');
  userButton.classList.add('hidden');
  myPlaylists  = [];
  favoritedIds = new Set();
  hideMyPlaylists();
  document.getElementById('sidebarPlaylists').innerHTML =
    '<div class="sidebar-playlist-empty"><span>Log in to create playlists</span></div>';
  document.getElementById('trackSectionTitle').textContent = 'All Tracks';
  loadTracks();
}

function setLoading(btn, spinnerId, isLoading) {
  btn.disabled = isLoading;
  document.getElementById(spinnerId).classList.toggle('show', isLoading);
}

async function checkSession() {
  try {
    const data = await fetch('auth/me.php', { credentials: 'include' }).then(r => r.json());
    if (data.success) await setUserUI(data.user);
  } catch { }
}

/* ════════════════════════════════════════
   SECTION VISIBILITY
════════════════════════════════════════ */
function showMyPlaylists() {
  const sec = document.getElementById('sectionMyPlaylists');
  if (sec && isLoggedIn()) sec.style.display = 'block';
}
function hideMyPlaylists() {
  const sec = document.getElementById('sectionMyPlaylists');
  if (sec) sec.style.display = 'none';
}

/* ════════════════════════════════════════
   PLAYER — State & Elements
════════════════════════════════════════ */
const Player = {
  tracks: [], currentIndex: 0, howl: null,
  isPlaying: false, isShuffle: false, isRepeat: false, seekInterval: null,
};
const gradients = ['g1','g2','g3','g4','g5'];

const els = {
  pThumb:       document.getElementById('pThumb'),
  pTitle:       document.getElementById('pTitle'),
  pArtist:      document.getElementById('pArtist'),
  pPlayPause:   document.getElementById('pPlayPause'),
  pPrev:        document.getElementById('pPrev'),
  pNext:        document.getElementById('pNext'),
  pShuffle:     document.getElementById('pShuffle'),
  pRepeat:      document.getElementById('pRepeat'),
  pProgressBar: document.getElementById('pProgressBar'),
  pFill:        document.getElementById('pFill'),
  pCurrent:     document.getElementById('pCurrent'),
  pTotal:       document.getElementById('pTotal'),
  npTitle:      document.getElementById('npTitle'),
  npArtist:     document.getElementById('npArtist'),
  npCover:      document.querySelector('.np-cover-art'),
  npPlayBtn:    document.getElementById('npPlayBtn'),
  npPlayPause:  document.getElementById('npPlayPause'),
  npPrev:       document.getElementById('npPrev'),
  npNext:       document.getElementById('npNext'),
  npShuffle:    document.getElementById('npShuffle'),
  npRepeat:     document.getElementById('npRepeat'),
  npFill:       document.getElementById('npFill'),
  npCurrent:    document.getElementById('npCurrent'),
  npTotal:      document.getElementById('npTotal'),
  trackList:    document.getElementById('trackList'),
  upNextList:   document.getElementById('upNextList'),
  volSlider:    document.getElementById('volSlider'),
};

/* ════════════════════════════════════════
   PLAYER — Load Tracks
════════════════════════════════════════ */
async function loadTracks(params = {}) {
  els.trackList.innerHTML = `
    <div class="tracks-loading">
      <div class="loading-spinner"></div>
      <span>Loading tracks...</span>
    </div>`;
  const query = new URLSearchParams(params).toString();
  const url   = `api/tracks.php${query ? '?' + query : ''}`;
  try {
    const res  = await fetch(url, { credentials: 'include' });
    const data = await res.json();
    if (data.success && data.tracks.length > 0) {
      Player.tracks = data.tracks;
      renderTrackList(data.tracks);
      renderUpNext(data.tracks);
      loadTrack(0, false);
    } else {
      els.trackList.innerHTML =
        '<p style="padding:20px 12px;color:var(--muted);font-size:13px">No tracks found.</p>';
    }
  } catch (e) {
    console.error(e);
    els.trackList.innerHTML =
      '<p style="padding:20px 12px;color:var(--muted);font-size:13px">Failed to load tracks.</p>';
  }
}

/* ════════════════════════════════════════
   PLAYER — Render Track List
════════════════════════════════════════ */
function renderTrackList(tracks) {
  els.trackList.innerHTML = tracks.map((t, i) => `
    <div class="track-item" data-index="${i}">
      <div class="track-num-wrap">
        <span class="track-num">${i + 1}</span>
        <svg class="track-play" width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
          <polygon points="5 3 19 12 5 21 5 3"/>
        </svg>
      </div>
      <div class="track-thumb">
        ${t.cover
          ? `<img src="${escHtml(t.cover)}" alt="${escHtml(t.title)}"
                  style="width:100%;height:100%;object-fit:cover;border-radius:8px"/>`
          : `<div class="${gradients[i % gradients.length]}"></div>`}
      </div>
      <div class="track-meta">
        <h4>${escHtml(t.title)}</h4>
        <span>${escHtml(t.artist)}</span>
      </div>
      <div class="track-duration">${formatTime(t.duration)}</div>
      <div class="track-fav">
        <svg width="15" height="15" viewBox="0 0 24 24"
             fill="${favoritedIds.has(Number(t.id)) ? 'currentColor' : 'none'}"
             stroke="currentColor" stroke-width="2">
          <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
        </svg>
      </div>
      <div class="track-more">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="5" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="12" cy="19" r="1"/>
        </svg>
      </div>
    </div>
  `).join('');

  // Click → play
  els.trackList.querySelectorAll('.track-item').forEach(item => {
    item.addEventListener('click', e => {
      if (e.target.closest('.track-fav') || e.target.closest('.track-more')) return;
      loadTrack(+item.dataset.index, true);
    });
  });

  // Favorite
  els.trackList.querySelectorAll('.track-fav').forEach((btn, i) => {
    const track = tracks[i];
    if (!track) return;
    btn.addEventListener('click', async e => {
      e.stopPropagation();
      if (!isLoggedIn()) { openModal('login'); return; }
      const nowFav = btn.querySelector('svg').getAttribute('fill') === 'none';
      btn.querySelector('svg').setAttribute('fill', nowFav ? 'currentColor' : 'none');
      try {
        const data = await callAPI('api/favorites/toggle.php', { track_id: Number(track.id) });
        if (data.success) {
          nowFav ? favoritedIds.add(Number(track.id)) : favoritedIds.delete(Number(track.id));
          showToast(nowFav ? '♥ Added to Favorites' : 'Removed from Favorites');
          updateBottomBarFav(Player.tracks[Player.currentIndex]);
        } else {
          btn.querySelector('svg').setAttribute('fill', nowFav ? 'none' : 'currentColor');
          showToast(data.message, false);
        }
      } catch {
        btn.querySelector('svg').setAttribute('fill', nowFav ? 'none' : 'currentColor');
        showToast('Cannot connect to server.', false);
      }
    });
  });

  // More → context menu
  els.trackList.querySelectorAll('.track-more').forEach((btn, i) => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      if (!isLoggedIn()) { openModal('login'); return; }
      const track = tracks[i];
      if (!track) return;
      openContextMenu(e, Number(track.id));
    });
  });
}

/* ════════════════════════════════════════
   PLAYER — Render Up Next
════════════════════════════════════════ */
function renderUpNext(tracks) {
  els.upNextList.innerHTML = tracks.map((t, i) => `
    <div class="up-next-item ${i === Player.currentIndex ? 'playing' : ''}" data-index="${i}">
      <div class="un-thumb">
        ${t.cover
          ? `<img src="${escHtml(t.cover)}" alt="${escHtml(t.title)}"
                  style="width:100%;height:100%;object-fit:cover;border-radius:6px"/>`
          : `<div class="${gradients[i % gradients.length]}"></div>`}
      </div>
      <div class="un-meta">
        <h5>${escHtml(t.title)}</h5>
        <span>${escHtml(t.artist)}</span>
      </div>
      ${i === Player.currentIndex
        ? '<div class="un-eq"><span></span><span></span><span></span></div>' : ''}
    </div>
  `).join('');

  els.upNextList.querySelectorAll('.up-next-item').forEach(item => {
    item.addEventListener('click', () => loadTrack(+item.dataset.index, true));
  });
}

/* ════════════════════════════════════════
   PLAYER — Load & Play Track
════════════════════════════════════════ */
function loadTrack(index, autoplay = false) {
  if (index < 0 || index >= Player.tracks.length) return;
  if (Player.howl) { Player.howl.stop(); Player.howl.unload(); clearInterval(Player.seekInterval); }
  Player.currentIndex = index;
  const track = Player.tracks[index];
  updateTrackUI(track, index);
  Player.howl = new Howl({
    src: [track.file_path], html5: true, volume: getVolume(),
    onplay:      () => { Player.isPlaying = true;  setPlayIcon(true);  startSeekInterval(); },
    onpause:     () => { Player.isPlaying = false; setPlayIcon(false); clearInterval(Player.seekInterval); },
    onstop:      () => { Player.isPlaying = false; setPlayIcon(false); clearInterval(Player.seekInterval); },
    onend:       () => { clearInterval(Player.seekInterval); handleTrackEnd(); },
    onloaderror: () => console.warn('Audio not found:', track.file_path),
  });
  if (autoplay) Player.howl.play();
  else setPlayIcon(false);
  recordPlay(track);
  highlightTrack(index);
  updateUpNextHighlight(index);
}

function updateTrackUI(track, index) {
  const grad = gradients[index % gradients.length];

  // Bottom bar
  els.pTitle.textContent    = track.title;
  els.pArtist.textContent   = track.artist;
  els.pTotal.textContent    = formatTime(track.duration);
  els.pCurrent.textContent  = '0:00';
  if (els.pThumb) {
    if (track.cover) {
      els.pThumb.style.backgroundImage    = `url('${track.cover}')`;
      els.pThumb.style.backgroundSize     = 'cover';
      els.pThumb.style.backgroundPosition = 'center';
      els.pThumb.className = '';
    } else {
      els.pThumb.style.backgroundImage = '';
      els.pThumb.className = grad;
    }
  }

  // Right bar
  els.npTitle.textContent   = track.title;
  els.npArtist.textContent  = track.artist;
  els.npTotal.textContent   = formatTime(track.duration);
  els.npCurrent.textContent = '0:00';
  if (els.npCover) {
    if (track.cover) {
      els.npCover.style.backgroundImage    = `url('${track.cover}')`;
      els.npCover.style.backgroundSize     = 'cover';
      els.npCover.style.backgroundPosition = 'center';
      els.npCover.className = 'np-cover-art';
    } else {
      els.npCover.style.backgroundImage = '';
      els.npCover.className = `np-cover-art ${grad}`;
    }
  }

  setProgress(0);
  updateBottomBarFav(track);
}

function setPlayIcon(playing) {
  const pause = `<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
    <rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>`;
  const play  = `<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
    <polygon points="5 3 19 12 5 21 5 3"/></svg>`;
  if (els.pPlayPause)  els.pPlayPause.innerHTML  = playing ? pause : play;
  if (els.npPlayPause) els.npPlayPause.innerHTML = playing ? pause : play;
  if (els.npPlayBtn) {
    els.npPlayBtn.innerHTML = playing
      ? `<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" style="color:var(--bg)">
           <rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>`
      : `<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" style="color:var(--bg);margin-left:2px">
           <polygon points="5 3 19 12 5 21 5 3"/></svg>`;
  }
}

function setProgress(pct) {
  if (els.pFill)  els.pFill.style.width  = `${pct}%`;
  if (els.npFill) els.npFill.style.width = `${pct}%`;
}

function highlightTrack(index) {
  document.querySelectorAll('.track-item').forEach((item, i) =>
    item.classList.toggle('playing', i === index));
}

function updateUpNextHighlight(index) {
  document.querySelectorAll('.up-next-item').forEach((item, i) => {
    item.classList.toggle('playing', i === index);
    const eq = item.querySelector('.un-eq');
    if (i === index && !eq)
      item.insertAdjacentHTML('beforeend', '<div class="un-eq"><span></span><span></span><span></span></div>');
    else if (i !== index && eq) eq.remove();
  });
}

function updateBottomBarFav(track) {
  const pFav = document.getElementById('pFav');
  if (!pFav || !track) return;
  const isFav = favoritedIds.has(Number(track.id));
  const svg   = pFav.querySelector('svg');
  pFav.classList.toggle('active', isFav);
  svg.setAttribute('fill',   isFav ? 'currentColor' : 'none');
  svg.setAttribute('stroke', isFav ? 'none' : 'currentColor');
  svg.style.color = isFav ? '#ff6b9d' : 'var(--muted)';
}

/* ════════════════════════════════════════
   PLAYER — Seek
════════════════════════════════════════ */
function startSeekInterval() {
  clearInterval(Player.seekInterval);
  Player.seekInterval = setInterval(() => {
    if (!Player.howl || !Player.isPlaying) return;
    const seek     = Player.howl.seek()     || 0;
    const duration = Player.howl.duration() || Player.tracks[Player.currentIndex]?.duration || 1;
    const pct      = (seek / duration) * 100;
    setProgress(pct);
    els.pCurrent.textContent  = formatTime(Math.floor(seek));
    els.npCurrent.textContent = formatTime(Math.floor(seek));
  }, 500);
}

els.pProgressBar?.addEventListener('click', e => {
  if (!Player.howl) return;
  const rect = els.pProgressBar.getBoundingClientRect();
  const pct  = (e.clientX - rect.left) / rect.width;
  Player.howl.seek(Player.howl.duration() * pct);
  setProgress(pct * 100);
});

document.getElementById('npProgressBar')?.addEventListener('click', e => {
  if (!Player.howl) return;
  const bar = document.getElementById('npProgressBar');
  const pct = (e.clientX - bar.getBoundingClientRect().left) / bar.offsetWidth;
  Player.howl.seek(Player.howl.duration() * pct);
  setProgress(pct * 100);
});

/* ════════════════════════════════════════
   PLAYER — Controls
════════════════════════════════════════ */
function togglePlay() { if (!Player.howl) return; Player.isPlaying ? Player.howl.pause() : Player.howl.play(); }
function playNext() {
  let next;
  if (Player.isShuffle) {
    do { next = Math.floor(Math.random() * Player.tracks.length); }
    while (next === Player.currentIndex && Player.tracks.length > 1);
  } else { next = (Player.currentIndex + 1) % Player.tracks.length; }
  loadTrack(next, true);
}
function playPrev() {
  if (Player.howl && Player.howl.seek() > 3) { Player.howl.seek(0); return; }
  const prev = Player.currentIndex > 0 ? Player.currentIndex - 1 : Player.tracks.length - 1;
  loadTrack(prev, Player.isPlaying);
}
function handleTrackEnd() {
  if (Player.isRepeat) { Player.howl.seek(0); Player.howl.play(); } else playNext();
}
function toggleShuffle() {
  Player.isShuffle = !Player.isShuffle;
  const c = Player.isShuffle ? 'var(--accent2)' : '';
  if (els.pShuffle)  els.pShuffle.style.color  = c;
  if (els.npShuffle) els.npShuffle.style.color = c;
}
function toggleRepeat() {
  Player.isRepeat = !Player.isRepeat;
  const c = Player.isRepeat ? 'var(--accent2)' : '';
  if (els.pRepeat)  els.pRepeat.style.color  = c;
  if (els.npRepeat) els.npRepeat.style.color = c;
}

els.pPlayPause ?.addEventListener('click', togglePlay);
els.pPrev      ?.addEventListener('click', playPrev);
els.pNext      ?.addEventListener('click', playNext);
els.pShuffle   ?.addEventListener('click', toggleShuffle);
els.pRepeat    ?.addEventListener('click', toggleRepeat);
els.npPlayBtn  ?.addEventListener('click', togglePlay);
els.npPlayPause?.addEventListener('click', togglePlay);
els.npPrev     ?.addEventListener('click', playPrev);
els.npNext     ?.addEventListener('click', playNext);
els.npShuffle  ?.addEventListener('click', toggleShuffle);
els.npRepeat   ?.addEventListener('click', toggleRepeat);

function getVolume() { return els.volSlider ? els.volSlider.value / 100 : 0.7; }
els.volSlider?.addEventListener('input', function () {
  this.style.background = `linear-gradient(90deg, var(--accent) ${this.value}%, var(--surface2) ${this.value}%)`;
  if (Player.howl) Player.howl.volume(this.value / 100);
});

// Bottom bar fav click
document.getElementById('pFav')?.addEventListener('click', async () => {
  if (!isLoggedIn()) { openModal('login'); return; }
  const track = Player.tracks[Player.currentIndex];
  if (!track) return;
  const isFav  = favoritedIds.has(Number(track.id));
  const nowFav = !isFav;
  nowFav ? favoritedIds.add(Number(track.id)) : favoritedIds.delete(Number(track.id));
  updateBottomBarFav(track);
  updateFavIcons();
  try {
    const data = await callAPI('api/favorites/toggle.php', { track_id: Number(track.id) });
    if (!data.success) {
      nowFav ? favoritedIds.delete(Number(track.id)) : favoritedIds.add(Number(track.id));
      updateBottomBarFav(track); updateFavIcons();
    } else showToast(nowFav ? '♥ Added to Favorites' : 'Removed from Favorites');
  } catch {
    nowFav ? favoritedIds.delete(Number(track.id)) : favoritedIds.add(Number(track.id));
    updateBottomBarFav(track); updateFavIcons();
  }
});

// Queue button → add current to playlist
document.getElementById('btnAddToPlaylist')?.addEventListener('click', e => {
  e.stopPropagation();
  if (!isLoggedIn()) { openModal('login'); return; }
  const track = Player.tracks[Player.currentIndex];
  if (!track) { showToast('No track playing', false); return; }
  openContextMenu(e, Number(track.id));
});

/* ════════════════════════════════════════
   FAVORITES
════════════════════════════════════════ */
let favoritedIds = new Set();

async function loadFavorites() {
  try {
    const res  = await fetch('api/favorites/list.php', { credentials: 'include' });
    const data = await res.json();
    if (data.success) {
      favoritedIds = new Set(data.ids.map(Number));
      updateFavIcons();
    }
  } catch (e) { console.error(e); }
}

function updateFavIcons() {
  document.querySelectorAll('.track-item').forEach((item, i) => {
    const track = Player.tracks[i];
    if (!track) return;
    const btn = item.querySelector('.track-fav svg');
    if (!btn) return;
    btn.setAttribute('fill', favoritedIds.has(Number(track.id)) ? 'currentColor' : 'none');
  });
  const cur = Player.tracks[Player.currentIndex];
  if (cur) updateBottomBarFav(cur);
}

/* ════════════════════════════════════════
   GENRE TAGS
════════════════════════════════════════ */
document.querySelectorAll('.genre-tag').forEach(tag => {
  tag.addEventListener('click', function () {
    document.querySelectorAll('.genre-tag').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.nav-item').forEach(i => i.classList.remove('active'));
    document.querySelectorAll('.sidebar-playlist-item').forEach(i => i.classList.remove('active'));
    this.classList.add('active');
    hideMyPlaylists();
    const genre = this.textContent.trim().toLowerCase();
    document.getElementById('trackSectionTitle').textContent =
      genre === 'all' ? 'All Tracks' : genre.charAt(0).toUpperCase() + genre.slice(1);
    genre === 'all' ? loadTracks() : loadTracks({ genre });
  });
});

/* ════════════════════════════════════════
   NAV ITEMS
════════════════════════════════════════ */
document.querySelectorAll('.nav-item').forEach(item => {
  item.addEventListener('click', async function (e) {
    e.preventDefault();
    document.querySelectorAll('.nav-item').forEach(i => i.classList.remove('active'));
    document.querySelectorAll('.genre-tag').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.sidebar-playlist-item').forEach(i => i.classList.remove('active'));
    this.classList.add('active');

    // Explore
    if (this.id === 'navExplore') {
      hideMyPlaylists();
      loadExplore();
      return;
    }

    const label = this.textContent.trim();

    if (label === 'Favorites') {
      hideMyPlaylists();
      document.getElementById('trackSectionTitle').textContent = '♥ Favorites';
      if (!isLoggedIn()) { openModal('login'); return; }
      els.trackList.innerHTML = `<div class="tracks-loading"><div class="loading-spinner"></div><span>Loading...</span></div>`;
      try {
        const res  = await fetch('api/favorites/list.php', { credentials: 'include' });
        const data = await res.json();
        if (data.tracks.length > 0) {
          Player.tracks = data.tracks;
          renderTrackList(data.tracks);
          renderUpNext(data.tracks);
          loadTrack(0, false);
        } else {
          els.trackList.innerHTML =
            '<p style="padding:20px 12px;color:var(--muted);font-size:13px">No favorites yet — click ♥ on any track!</p>';
        }
      } catch (e) { console.error(e); }

    } else if (label === 'Home') {
      showMyPlaylists();
      document.getElementById('trackSectionTitle').textContent = 'All Tracks';
      loadTracks();
    }
  });
});

/* ════════════════════════════════════════
   EXPLORE
════════════════════════════════════════ */
async function loadExplore() {
  document.getElementById('trackSectionTitle').textContent = 'Explore by Genre';
  els.trackList.innerHTML = `<div class="tracks-loading"><div class="loading-spinner"></div><span>Loading...</span></div>`;
  try {
    const res  = await fetch('api/tracks.php', { credentials: 'include' });
    const data = await res.json();
    if (!data.success) return;

    Player.tracks = data.tracks;

    const genres = {};
    data.tracks.forEach(t => {
      const g = t.genre || 'other';
      if (!genres[g]) genres[g] = [];
      genres[g].push(t);
    });

    let html = '';
    let globalIndex = 0;
    for (const [genre, tracks] of Object.entries(genres)) {
      const label = genre.charAt(0).toUpperCase() + genre.slice(1);
      html += `
        <div class="explore-genre-section">
          <div class="explore-genre-header">
            <span class="explore-genre-dot"></span>
            ${label}
            <span class="explore-genre-count">${tracks.length} tracks</span>
          </div>`;
      tracks.forEach((t, i) => {
        const idx  = globalIndex++;
        const grad = gradients[idx % gradients.length];
        html += `
          <div class="track-item" data-index="${idx}">
            <div class="track-num-wrap">
              <span class="track-num">${i + 1}</span>
              <svg class="track-play" width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                <polygon points="5 3 19 12 5 21 5 3"/>
              </svg>
            </div>
            <div class="track-thumb">
              ${t.cover
                ? `<img src="${escHtml(t.cover)}" style="width:100%;height:100%;object-fit:cover;border-radius:8px"/>`
                : `<div class="${grad}"></div>`}
            </div>
            <div class="track-meta"><h4>${escHtml(t.title)}</h4><span>${escHtml(t.artist)}</span></div>
            <div class="track-duration">${formatTime(t.duration)}</div>
            <div class="track-fav">
              <svg width="15" height="15" viewBox="0 0 24 24"
                   fill="${favoritedIds.has(Number(t.id)) ? 'currentColor' : 'none'}"
                   stroke="currentColor" stroke-width="2">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
              </svg>
            </div>
            <div class="track-more">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="5" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="12" cy="19" r="1"/>
              </svg>
            </div>
          </div>`;
      });
      html += `</div>`;
    }

    els.trackList.innerHTML = html;
    renderUpNext(data.tracks);
    loadTrack(0, false);

    els.trackList.querySelectorAll('.track-item').forEach(item => {
      item.addEventListener('click', e => {
        if (e.target.closest('.track-fav') || e.target.closest('.track-more')) return;
        loadTrack(+item.dataset.index, true);
      });
    });
    els.trackList.querySelectorAll('.track-fav').forEach((btn, i) => {
      const track = data.tracks[i];
      btn.addEventListener('click', async e => {
        e.stopPropagation();
        if (!isLoggedIn()) { openModal('login'); return; }
        const nowFav = btn.querySelector('svg').getAttribute('fill') === 'none';
        btn.querySelector('svg').setAttribute('fill', nowFav ? 'currentColor' : 'none');
        try {
          const d = await callAPI('api/favorites/toggle.php', { track_id: Number(track.id) });
          if (d.success) {
            nowFav ? favoritedIds.add(Number(track.id)) : favoritedIds.delete(Number(track.id));
            showToast(nowFav ? '♥ Added to Favorites' : 'Removed from Favorites');
          }
        } catch { }
      });
    });
    els.trackList.querySelectorAll('.track-more').forEach((btn, i) => {
      btn.addEventListener('click', e => {
        e.stopPropagation();
        if (!isLoggedIn()) { openModal('login'); return; }
        openContextMenu(e, Number(data.tracks[i].id));
      });
    });
  } catch (err) { console.error(err); }
}

/* ════════════════════════════════════════
   SEARCH
════════════════════════════════════════ */
const searchInput = document.getElementById('searchInput');
searchInput?.addEventListener('input', async function () {
  const query = this.value.trim().toLowerCase();
  if (!query) {
    document.querySelectorAll('.track-item').forEach(item => item.style.display = '');
    document.getElementById('trackSectionTitle').textContent = 'All Tracks';
    return;
  }
  // Load all tracks nếu chưa có
  if (Player.tracks.length === 0) await loadTracks();
  document.getElementById('trackSectionTitle').textContent = `Search: "${this.value}"`;
  document.querySelectorAll('.track-item').forEach((item, i) => {
    const track = Player.tracks[i];
    if (!track) return;
    const match =
      track.title.toLowerCase().includes(query) ||
      track.artist.toLowerCase().includes(query) ||
      (track.genre || '').toLowerCase().includes(query);
    item.style.display = match ? '' : 'none';
  });
});
searchInput?.addEventListener('keydown', function (e) {
  if (e.key === 'Escape') { this.value = ''; this.dispatchEvent(new Event('input')); }
});

/* ════════════════════════════════════════
   MY PLAYLISTS
════════════════════════════════════════ */
let myPlaylists = [];

const modalPl        = document.getElementById('modalPlaylist');
const modalPlClose   = document.getElementById('modalPlClose');
const btnCreatePl    = document.getElementById('btnCreatePlaylist');
const contextMenu    = document.getElementById('contextMenu');
const contextMenuPls = document.getElementById('contextMenuPlaylists');
const contextNewPl   = document.getElementById('contextNewPlaylist');
const sidebarPls     = document.getElementById('sidebarPlaylists');
const myPlaylistGrid = document.getElementById('myPlaylistGrid');

function openPlaylistModal() {
  if (!isLoggedIn()) { openModal('login'); return; }
  overlay.classList.add('show');
  modalPl.classList.add('show');
  modal.classList.remove('show');
  document.getElementById('plName').value = '';
  document.getElementById('plDesc').value = '';
  setTimeout(() => document.getElementById('plName').focus(), 100);
}
function closePlaylistModal() {
  overlay.classList.remove('show');
  modalPl.classList.remove('show');
}

document.getElementById('btnNewPlaylist') ?.addEventListener('click', openPlaylistModal);
document.getElementById('btnNewPlaylist2')?.addEventListener('click', openPlaylistModal);
modalPlClose?.addEventListener('click', closePlaylistModal);

btnCreatePl?.addEventListener('click', async () => {
  const name = document.getElementById('plName').value.trim();
  const desc = document.getElementById('plDesc').value.trim();
  if (!name) { document.getElementById('plName').focus(); return; }
  setLoading(btnCreatePl, 'spinnerPlaylist', true);
  try {
    const data = await callAPI('api/playlist/create.php', { name, description: desc });
    if (data.success) {
      closePlaylistModal();
      myPlaylists.unshift(data.playlist);
      renderSidebarPlaylists();
      renderMyPlaylistGrid();
      showToast('✓ Playlist created!');
    } else showToast(data.message, false);
  } catch { showToast('Cannot connect to server.', false); }
  finally  { setLoading(btnCreatePl, 'spinnerPlaylist', false); }
});
document.getElementById('plName')?.addEventListener('keydown', e => {
  if (e.key === 'Enter') btnCreatePl.click();
});

async function loadMyPlaylists() {
  try {
    const res  = await fetch('api/playlist/list.php', { credentials: 'include' });
    const data = await res.json();
    if (data.success) {
      myPlaylists = data.playlists;
      renderSidebarPlaylists();
      renderMyPlaylistGrid();
    }
  } catch (e) { console.error(e); }
}

function renderSidebarPlaylists() {
  if (myPlaylists.length === 0) {
    sidebarPls.innerHTML = '<div class="sidebar-playlist-empty"><span>No playlists yet — create one!</span></div>';
    return;
  }
  sidebarPls.innerHTML = myPlaylists.map(pl => `
    <div class="sidebar-playlist-item" data-id="${pl.id}">
      <div class="sidebar-playlist-icon">♫</div>
      <div class="sidebar-playlist-meta">
        ${escHtml(pl.name)}
        <span>${pl.track_count} tracks</span>
      </div>
      <button class="sidebar-playlist-delete" data-id="${pl.id}" title="Delete">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="3 6 5 6 21 6"/>
          <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
        </svg>
      </button>
    </div>
  `).join('');
  sidebarPls.querySelectorAll('.sidebar-playlist-item').forEach(item => {
    item.addEventListener('click', e => {
      if (e.target.closest('.sidebar-playlist-delete')) return;
      const pl = myPlaylists.find(p => p.id == item.dataset.id);
      if (pl) openPlaylistView(pl);
    });
  });
  sidebarPls.querySelectorAll('.sidebar-playlist-delete').forEach(btn => {
    btn.addEventListener('click', e => { e.stopPropagation(); deletePlaylist(+btn.dataset.id); });
  });
}

function renderMyPlaylistGrid() {
  if (!myPlaylistGrid) return;
  if (myPlaylists.length === 0) {
    myPlaylistGrid.innerHTML = `
      <div style="grid-column:1/-1;padding:20px 0;color:var(--muted);font-size:13px">
        No playlists yet. Click <strong style="color:var(--accent2)">+ New playlist</strong> to create one!
      </div>`;
    return;
  }
  myPlaylistGrid.innerHTML = myPlaylists.map(pl => `
    <div class="my-playlist-card" data-id="${pl.id}">
      <div class="my-playlist-card-icon">♫</div>
      <h4>${escHtml(pl.name)}</h4>
      <span>${pl.track_count} tracks</span>
      <button class="my-playlist-card-del" data-id="${pl.id}">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="3 6 5 6 21 6"/>
          <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
        </svg>
      </button>
    </div>
  `).join('');
  myPlaylistGrid.querySelectorAll('.my-playlist-card').forEach(card => {
    card.addEventListener('click', e => {
      if (e.target.closest('.my-playlist-card-del')) return;
      const pl = myPlaylists.find(p => p.id == card.dataset.id);
      if (pl) openPlaylistView(pl);
    });
  });
  myPlaylistGrid.querySelectorAll('.my-playlist-card-del').forEach(btn => {
    btn.addEventListener('click', e => { e.stopPropagation(); deletePlaylist(+btn.dataset.id); });
  });
}

async function openPlaylistView(playlist) {
  document.querySelectorAll('.nav-item').forEach(i => i.classList.remove('active'));
  document.querySelectorAll('.genre-tag').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.sidebar-playlist-item').forEach(i =>
    i.classList.toggle('active', i.dataset.id == playlist.id));
  hideMyPlaylists();
  document.getElementById('trackSectionTitle').textContent = `♫ ${playlist.name}`;
  try {
    const res  = await fetch(`api/playlist/tracks.php?id=${playlist.id}`, { credentials: 'include' });
    const data = await res.json();
    if (data.success) {
      if (data.tracks.length > 0) {
        Player.tracks = data.tracks;
        renderTrackList(data.tracks);
        renderUpNext(data.tracks);
        loadTrack(0, false);
      } else {
        els.trackList.innerHTML =
          '<p style="padding:20px 12px;color:var(--muted);font-size:13px">Empty playlist. Click ··· on any track to add!</p>';
      }
      document.querySelector('.main').scrollTo({ top: 400, behavior: 'smooth' });
    }
  } catch (e) { console.error(e); }
}

async function deletePlaylist(id) {
  if (!confirm('Delete this playlist?')) return;
  try {
    const data = await callAPI('api/playlist/delete.php', { playlist_id: id });
    if (data.success) {
      myPlaylists = myPlaylists.filter(p => p.id !== id);
      renderSidebarPlaylists();
      renderMyPlaylistGrid();
      showToast('Playlist deleted.');
      document.getElementById('trackSectionTitle').textContent = 'All Tracks';
      showMyPlaylists();
      loadTracks();
    }
  } catch (e) { console.error(e); }
}

/* ════════════════════════════════════════
   CONTEXT MENU
════════════════════════════════════════ */
function openContextMenu(e, trackId) {
  e.preventDefault();
  e.stopPropagation();
  contextMenuPls.innerHTML = myPlaylists.length === 0
    ? '<div style="padding:6px 10px;font-size:12px;color:var(--muted2)">No playlists yet</div>'
    : myPlaylists.map(pl => `
        <div class="context-menu-item" data-pl-id="${pl.id}">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <line x1="8" x2="21" y1="6" y2="6"/><line x1="8" x2="21" y1="12" y2="12"/><line x1="8" x2="21" y1="18" y2="18"/>
          </svg>
          ${escHtml(pl.name)}
        </div>
      `).join('');
  contextMenuPls.querySelectorAll('.context-menu-item').forEach(item => {
    item.addEventListener('click', e => { e.stopPropagation(); addTrackToPlaylist(+item.dataset.plId, trackId); });
  });
  const x = Math.min(e.clientX, window.innerWidth  - 210);
  const y = Math.min(e.clientY, window.innerHeight - 200);
  contextMenu.style.left = x + 'px';
  contextMenu.style.top  = y + 'px';
  contextMenu.classList.add('show');
}
function closeContextMenu() { contextMenu.classList.remove('show'); }
contextNewPl?.addEventListener('click', () => { closeContextMenu(); openPlaylistModal(); });
document.addEventListener('click', () => closeContextMenu());

async function addTrackToPlaylist(playlistId, trackId) {
  closeContextMenu();
  if (!playlistId || !trackId) { showToast('Something went wrong.', false); return; }
  try {
    const data = await callAPI('api/playlist/add_track.php', { playlist_id: playlistId, track_id: trackId });
    showToast(data.success ? '✓ ' + data.message : data.message, data.success);
    if (data.success) {
      const pl = myPlaylists.find(p => p.id === playlistId);
      if (pl) { pl.track_count = (parseInt(pl.track_count) || 0) + 1; renderSidebarPlaylists(); renderMyPlaylistGrid(); }
    }
  } catch (e) { console.error(e); showToast('Cannot connect to server.', false); }
}

/* ════════════════════════════════════════
   TOAST
════════════════════════════════════════ */
function showToast(message, success = true) {
  document.querySelectorAll('.toast').forEach(t => t.remove());
  const toast = document.createElement('div');
  toast.className   = `toast ${success ? 'toast-success' : 'toast-error'}`;
  toast.textContent = message;
  document.body.appendChild(toast);
  requestAnimationFrame(() => toast.classList.add('show'));
  setTimeout(() => { toast.classList.remove('show'); setTimeout(() => toast.remove(), 300); }, 2500);
}

/* ════════════════════════════════════════
   STUDY TIMER
════════════════════════════════════════ */
const Timer = {
  total: 0, remaining: 0, interval: null,
  running: false, startedAt: null, elapsed: 0,
};
const CIRCUMFERENCE = 2 * Math.PI * 88;

const timerModal    = document.getElementById('timerModal');
const timerDisplay  = document.getElementById('timerDisplay');
const timerLabel    = document.getElementById('timerLabel');
const timerToggle   = document.getElementById('timerToggle');
const timerReset    = document.getElementById('timerReset');
const timerStop     = document.getElementById('timerStop');
const timerClose    = document.getElementById('timerClose');
const timerRingFill = document.getElementById('timerRingFill');
const todayTotal    = document.getElementById('todayTotal');
const historyList   = document.getElementById('historyList');

if (timerRingFill) {
  timerRingFill.style.strokeDasharray  = CIRCUMFERENCE;
  timerRingFill.style.strokeDashoffset = CIRCUMFERENCE;
}

function openTimer() {
  if (!timerModal) return;
  timerModal.classList.add('show');
}
function closeTimer() { timerModal?.classList.remove('show'); }

timerClose?.addEventListener('click', closeTimer);
timerModal?.addEventListener('click', e => { if (e.target === timerModal) closeTimer(); });

document.querySelectorAll('.timer-tab-btn').forEach(btn => {
  btn.addEventListener('click', function () {
    document.querySelectorAll('.timer-tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.timer-tab-content').forEach(c => c.classList.add('hidden'));
    this.classList.add('active');
    const id = 'tab' + this.dataset.tab.charAt(0).toUpperCase() + this.dataset.tab.slice(1);
    document.getElementById(id)?.classList.remove('hidden');
    if (this.dataset.tab === 'history') loadHistory();
  });
});

function getInputSeconds() {
  const h = parseInt(document.getElementById('inputHours')?.value)   || 0;
  const m = parseInt(document.getElementById('inputMinutes')?.value) || 0;
  const s = parseInt(document.getElementById('inputSeconds')?.value) || 0;
  return h * 3600 + m * 60 + s;
}

timerToggle?.addEventListener('click', () => Timer.running ? pauseTimer() : startTimer());

function startTimer() {
  if (Timer.remaining === 0) {
    Timer.total     = getInputSeconds();
    Timer.remaining = Timer.total;
    if (Timer.total === 0) { showToast('Please set a time first!', false); return; }
    Timer.startedAt = new Date();
    Timer.elapsed   = 0;
    const row = document.getElementById('timerInputRow');
    if (row) { row.style.opacity = '0.4'; row.style.pointerEvents = 'none'; }
  }
  Timer.running = true;
  if (timerLabel) timerLabel.textContent = 'Focusing...';
  setTimerPlayIcon(true);
  startTimerMusic();
  Timer.interval = setInterval(() => {
    Timer.remaining--;
    Timer.elapsed++;
    updateTimerDisplay();
    updateRing();
    if (Timer.remaining <= 0) { clearInterval(Timer.interval); Timer.running = false; onTimerEnd(true); }
  }, 1000);
}

function pauseTimer() {
  Timer.running = false;
  clearInterval(Timer.interval);
  if (timerLabel) timerLabel.textContent = 'Paused';
  setTimerPlayIcon(false);
  if (Player.howl && Player.isPlaying) Player.howl.pause();
}

timerStop?.addEventListener('click', () => {
  if (Timer.elapsed === 0) { closeTimer(); return; }
  if (!confirm('Stop and save this session?')) return;
  clearInterval(Timer.interval);
  Timer.running = false;
  onTimerEnd(false);
});

timerReset?.addEventListener('click', () => {
  clearInterval(Timer.interval);
  Timer.running = false; Timer.remaining = 0; Timer.elapsed = 0;
  if (timerDisplay) timerDisplay.textContent = '00:00:00';
  if (timerLabel)   timerLabel.textContent   = 'Ready';
  setTimerPlayIcon(false);
  if (timerRingFill) timerRingFill.style.strokeDashoffset = CIRCUMFERENCE;
  const row = document.getElementById('timerInputRow');
  if (row) { row.style.opacity = '1'; row.style.pointerEvents = 'auto'; }
  if (Player.howl && Player.isPlaying) Player.howl.pause();
});

function onTimerEnd(completed) {
  if (Player.howl && Player.isPlaying) Player.howl.pause();
  playBeep();
  if (Timer.elapsed > 5 && isLoggedIn()) saveSession(Timer.startedAt, Timer.elapsed, completed);
  if (timerLabel) timerLabel.textContent = completed ? '✓ Done!' : 'Stopped';
  setTimerPlayIcon(false);
  showToast(completed ? '🎉 Session complete!' : '📝 Session saved!', true);
  setTimeout(() => {
    Timer.remaining = 0; Timer.elapsed = 0;
    if (timerDisplay) timerDisplay.textContent = '00:00:00';
    if (timerLabel)   timerLabel.textContent   = 'Ready';
    if (timerRingFill) timerRingFill.style.strokeDashoffset = CIRCUMFERENCE;
    const row = document.getElementById('timerInputRow');
    if (row) { row.style.opacity = '1'; row.style.pointerEvents = 'auto'; }
  }, 2000);
}

function startTimerMusic() {
  const choice = document.getElementById('timerMusicSelect')?.value;
  if (!choice || choice === 'none') return;
  if (choice === 'all' && Player.tracks.length > 0) {
    loadTrack(Math.floor(Math.random() * Player.tracks.length), true);
  } else if (choice === 'current') {
    if (Player.howl && !Player.isPlaying) Player.howl.play();
    else if (Player.tracks.length > 0) loadTrack(Player.currentIndex, true);
  }
}

function updateTimerDisplay() {
  const h = Math.floor(Timer.remaining / 3600);
  const m = Math.floor((Timer.remaining % 3600) / 60);
  const s = Timer.remaining % 60;
  if (timerDisplay)
    timerDisplay.textContent = `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
}
function updateRing() {
  if (!timerRingFill || !Timer.total) return;
  timerRingFill.style.strokeDashoffset = CIRCUMFERENCE * (Timer.remaining / Timer.total);
}
function setTimerPlayIcon(playing) {
  if (!timerToggle) return;
  timerToggle.innerHTML = playing
    ? `<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
         <rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>`
    : `<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
         <polygon points="5 3 19 12 5 21 5 3"/></svg>`;
}

async function saveSession(startedAt, durationSeconds, completed) {
  try {
    await callAPI('api/study/save.php', {
      started_at: formatDatetime(startedAt),
      ended_at:   formatDatetime(new Date()),
      duration_seconds: durationSeconds,
      completed: completed ? 1 : 0,
    });
  } catch (e) { console.error(e); }
}
function formatDatetime(date) {
  return date.getFullYear() + '-' +
    String(date.getMonth()+1).padStart(2,'0') + '-' +
    String(date.getDate()).padStart(2,'0') + ' ' +
    String(date.getHours()).padStart(2,'0') + ':' +
    String(date.getMinutes()).padStart(2,'0') + ':' +
    String(date.getSeconds()).padStart(2,'0');
}


async function loadHistory() {
  if (!historyList) return;
  if (!isLoggedIn()) {
    historyList.innerHTML = '<div class="history-empty">Log in to see your study history.</div>';
    return;
  }
  historyList.innerHTML = `<div class="tracks-loading"><div class="loading-spinner"></div><span>Loading...</span></div>`;
  try {
    const res  = await fetch('api/study/history.php', { credentials: 'include' });
    const data = await res.json();
    if (!data.sessions.length) {
      historyList.innerHTML = '<div class="history-empty">No study sessions yet.<br>Start your first session! 💪</div>';
      return;
    }
    const groups = {};
    data.sessions.forEach(s => {
      if (!groups[s.study_date]) groups[s.study_date] = [];
      groups[s.study_date].push(s);
    });
    let html = '';
    for (const [date, sessions] of Object.entries(groups)) {
      const totalSecs = sessions.reduce((sum, s) => sum + parseInt(s.duration_seconds), 0);
      const th = Math.floor(totalSecs / 3600);
      const tm = Math.floor((totalSecs % 3600) / 60);
      const d  = new Date(date + 'T00:00:00');
      const lbl= d.toLocaleDateString('en-US', { weekday:'short', month:'short', day:'numeric' });
      html += `<div class="history-date-group">
        <div class="history-date-label">
          <span>${lbl}</span>
          <span class="history-date-total">${th}h ${tm}m total</span>
        </div>`;
      sessions.forEach(s => {
        const dur  = parseInt(s.duration_seconds);
        const dh   = Math.floor(dur / 3600);
        const dm   = Math.floor((dur % 3600) / 60);
        const ds   = dur % 60;
        const durT = dh > 0 ? `${dh}h ${dm}m` : dm > 0 ? `${dm}m ${ds}s` : `${ds}s`;
        const st   = new Date(s.started_at).toLocaleTimeString('en-US', { hour:'2-digit', minute:'2-digit' });
        const et   = s.ended_at ? new Date(s.ended_at).toLocaleTimeString('en-US', { hour:'2-digit', minute:'2-digit' }) : '—';
        html += `<div class="history-item">
          <div class="history-item-icon ${s.completed == 1 ? 'done' : 'stopped'}">${s.completed == 1 ? '✅' : '⏹️'}</div>
          <div class="history-item-meta">
            <strong>${st} → ${et}</strong>
            <span>${s.completed == 1 ? 'Completed' : 'Stopped early'}</span>
          </div>
          <div class="history-item-duration">${durT}</div>
        </div>`;
      });
      html += `</div>`;
    }
    historyList.innerHTML = html;
  } catch (e) {
    historyList.innerHTML = '<div class="history-empty">Failed to load history.</div>';
  }
}

function playBeep() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    [0, 0.2, 0.4].forEach(delay => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain); gain.connect(ctx.destination);
      osc.frequency.value = 880; osc.type = 'sine';
      gain.gain.setValueAtTime(0.3, ctx.currentTime + delay);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay + 0.3);
      osc.start(ctx.currentTime + delay);
      osc.stop(ctx.currentTime + delay + 0.35);
    });
  } catch (e) { }
}

/* ════════════════════════════════════════
   STATISTICS
════════════════════════════════════════ */

const statsModal = document.getElementById('statsModal');
const statsClose = document.getElementById('statsClose');

// Mở Stats
document.getElementById('navStats')?.addEventListener('click', e => {
  e.preventDefault();
  if (!isLoggedIn()) { openModal('login'); return; }
  statsModal.classList.add('show');
  loadStats();
});

statsClose?.addEventListener('click', () => statsModal.classList.remove('show'));
statsModal?.addEventListener('click', e => {
  if (e.target === statsModal) statsModal.classList.remove('show');
});

// Ghi lại mỗi lần phát track
async function recordPlay(track) {
  if (!isLoggedIn() || !track) return;
  try {
    await callAPI('api/stats/record.php', {
      track_id: Number(track.id),
      genre:    track.genre || '',
    });
  } catch (e) { /* silent */ }
}

// Load stats và render
async function loadStats() {
  // Show loading state
  document.getElementById('statTotalPlays').textContent = '...';
  document.getElementById('statTodayPlays').textContent = '...';
  document.getElementById('statActiveDays').textContent = '...';
  document.getElementById('statStudyTime').textContent  = '...';

  // Username
  const name = document.getElementById('userMenuName')?.textContent;
  if (name) document.getElementById('statsUsername').textContent = `@${name}`;

  try {
    const res  = await fetch('api/stats/summary.php', { credentials: 'include' });
    const data = await res.json();
    if (!data.success) return;

    const d = data;

    // Overview cards
    document.getElementById('statTotalPlays').textContent = d.total_plays;
    document.getElementById('statTodayPlays').textContent = d.today_plays;
    document.getElementById('statActiveDays').textContent = d.active_days;

    const sh = Math.floor(d.total_study / 3600);
    const sm = Math.floor((d.total_study % 3600) / 60);
    document.getElementById('statStudyTime').textContent =
      sh > 0 ? `${sh}h ${sm}m` : `${sm}m`;

    // Genre chart
    renderGenreChart(d.genres);

    // Top tracks
    renderTopTracks(d.top_tracks);

    // Study week chart
    renderStudyChart(d.study_week);

  } catch (e) { console.error(e); }
}

function renderGenreChart(genres) {
  const container = document.getElementById('genreChart');
  if (!genres.length) {
    container.innerHTML = '<p style="font-size:12px;color:var(--muted)">No data yet.</p>';
    return;
  }
  const max = Math.max(...genres.map(g => +g.count));
  container.innerHTML = genres.slice(0, 7).map(g => {
    const pct = Math.round((+g.count / max) * 100);
    const label = g.genre
      ? g.genre.charAt(0).toUpperCase() + g.genre.slice(1)
      : 'Other';
    return `
      <div class="genre-bar-row">
        <div class="genre-bar-info">
          <span>${label}</span>
          <span>${g.count} plays</span>
        </div>
        <div class="genre-bar-track">
          <div class="genre-bar-fill" style="width:${pct}%"></div>
        </div>
      </div>`;
  }).join('');
}

function renderTopTracks(tracks) {
  const container = document.getElementById('topTracks');
  if (!tracks.length) {
    container.innerHTML = '<p style="font-size:12px;color:var(--muted)">No data yet.</p>';
    return;
  }
  container.innerHTML = tracks.map((t, i) => `
    <div class="top-track-item">
      <div class="top-track-rank">${i + 1}</div>
      <div class="top-track-info">
        <strong>${escHtml(t.title)}</strong>
        <span>${escHtml(t.artist)}</span>
      </div>
      <div class="top-track-count">${t.count}×</div>
    </div>
  `).join('');
}

function renderStudyChart(sessions) {
  const container = document.getElementById('studyChart');

  // Tạo 7 ngày gần nhất
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
    const label = d.toLocaleDateString('en-US', { weekday: 'short' });
    const found = sessions.find(s => s.day === key);
    days.push({ label, seconds: found ? +found.seconds : 0 });
  }

  const maxSec = Math.max(...days.map(d => d.seconds), 1);

  container.innerHTML = days.map(d => {
    const pct     = Math.round((d.seconds / maxSec) * 64); // max height 64px
    const minutes = Math.round(d.seconds / 60);
    const isEmpty = d.seconds === 0;
    return `
      <div class="study-bar-col" title="${minutes}m">
        <div class="study-bar ${isEmpty ? 'empty' : ''}"
             style="height:${isEmpty ? 4 : pct}px"></div>
        <div class="study-bar-label">${d.label}</div>
      </div>`;
  }).join('');
}

/* ════════════════════════════════════════
   AMBIENT SOUND MIXER — MP3 version
════════════════════════════════════════ */

const AmbientSounds = {
  rain:     { howl: null, file: 'ambient/rain.mp3' },
  thunder:  { howl: null, file: 'ambient/thunder.mp3' },
  cafe:     { howl: null, file: 'ambient/cafe.mp3' },
  forest:   { howl: null, file: 'ambient/forest.mp3' },
  waves:    { howl: null, file: 'ambient/waves.mp3' },
  fire:     { howl: null, file: 'ambient/fire.mp3' },
  wind:     { howl: null, file: 'ambient/wind.mp3' },
  keyboard: { howl: null, file: 'ambient/keyboard.mp3' },
};

function getAmbientHowl(name) {
  const s = AmbientSounds[name];
  if (!s.howl) {
    s.howl = new Howl({
      src:        [s.file],
      loop:       true,
      volume:     0,
      html5:      false, 
      onloaderror: () => console.warn('Cannot load:', s.file),
    });
  }
  return s.howl;
}

function setAmbientVolume(name, vol) {
  const howl = getAmbientHowl(name);
  if (vol > 0) {
    if (!howl.playing()) howl.play();
    howl.fade(howl.volume(), vol * 0.7, 300);
  } else {
    howl.fade(howl.volume(), 0, 300);
    setTimeout(() => { if (howl.volume() === 0) howl.stop(); }, 350);
  }
}

function stopAllAmbient() {
  Object.keys(AmbientSounds).forEach(name => {
    const s = AmbientSounds[name];
    if (s.howl) { s.howl.stop(); }
  });
}

// Modal controls
const ambientModal = document.getElementById('ambientModal');
document.getElementById('ambientClose')?.addEventListener('click', () => ambientModal.classList.remove('show'));
document.getElementById('ambientDone') ?.addEventListener('click', () => ambientModal.classList.remove('show'));
ambientModal?.addEventListener('click', e => { if (e.target === ambientModal) ambientModal.classList.remove('show'); });

// Slider controls
document.querySelectorAll('.ambient-card').forEach(card => {
  const sound  = card.dataset.sound;
  const slider = card.querySelector('.ambient-slider');
  const volEl  = card.querySelector('.ambient-vol');

  slider.addEventListener('input', function () {
    const vol = +this.value / 100;
    volEl.textContent = `${this.value}%`;
    card.classList.toggle('active', vol > 0);
    setAmbientVolume(sound, vol);
    updateAmbientDot();
  });
});

// Reset
document.getElementById('ambientReset')?.addEventListener('click', () => {
  document.querySelectorAll('.ambient-card').forEach(card => {
    card.querySelector('.ambient-slider').value = 0;
    card.querySelector('.ambient-vol').textContent = '0%';
    card.classList.remove('active');
  });
  stopAllAmbient();
  updateAmbientDot();
});

function updateAmbientDot() {
  const anyActive = [...document.querySelectorAll('.ambient-slider')]
    .some(s => +s.value > 0);
  document.getElementById('openAmbientBtn')
    ?.classList.toggle('tool-active', anyActive);
}

/* ════════════════════════════════════════
   HELPERS
════════════════════════════════════════ */
function formatTime(s) {
  if (!s || isNaN(s)) return '0:00';
  return `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
}
function escHtml(str) {
  return String(str)
    .replace(/&/g,'&amp;').replace(/</g,'&lt;')
    .replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

/* ════════════════════════════════════════
   INIT
════════════════════════════════════════ */
async function init() {
  await checkSession();
  if (isLoggedIn()) showMyPlaylists();
  await loadTracks();
}
init();

// Study Timer button trên bottom bar
document.getElementById('openTimerBtn')?.addEventListener('click', () => {
  openTimer();
});

// Ambient button trên bottom bar  
document.getElementById('openAmbientBtn')?.addEventListener('click', () => {
  ambientModal.classList.add('show');
});