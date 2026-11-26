(function () {
  'use strict';

  var EMAIL = 'bytarre@gmail.com';
  var CONSENT_KEY = 'bytarre-consent';
  var TIKTOK_PROFILE = 'https://www.tiktok.com/@bytarre';

  /* ---------- Årtal i sidfoten ---------- */
  document.querySelectorAll('[data-year]').forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });

  /* ---------- Samtycke (cookies) ---------- */
  function getConsent() {
    try { return localStorage.getItem(CONSENT_KEY); } catch (e) { return null; }
  }
  function setConsent(value) {
    try { localStorage.setItem(CONSENT_KEY, value); } catch (e) { /* privat läge */ }
  }

  var banner = document.getElementById('consent');

  function showBanner() { if (banner) banner.hidden = false; }
  function hideBanner() { if (banner) banner.hidden = true; }

  document.querySelectorAll('[data-consent]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var previous = getConsent();
      var value = btn.getAttribute('data-consent');
      setConsent(value);
      hideBanner();
      if (value === 'accepted') {
        loadAllVideos();
      } else if (previous === 'accepted') {
        // TikTok-innehåll var redan laddat – ladda om sidan så att det tas bort.
        location.reload();
      }
    });
  });

  document.querySelectorAll('[data-open-consent]').forEach(function (btn) {
    btn.addEventListener('click', showBanner);
  });

  /* ---------- TikTok-videor (laddas först efter samtycke) ---------- */
  var playIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5-11-6.5Z"/></svg>';

  function iframeFor(frame) {
    var id = frame.getAttribute('data-tiktok');
    var iframe = document.createElement('iframe');
    iframe.src = 'https://www.tiktok.com/player/v1/' + encodeURIComponent(id) + '?description=0&music_info=0&rel=0';
    iframe.title = frame.getAttribute('data-title') || 'TikTok-video';
    iframe.allow = 'fullscreen; encrypted-media';
    iframe.referrerPolicy = 'strict-origin-when-cross-origin';
    if (!frame.hasAttribute('data-eager')) iframe.loading = 'lazy';
    return iframe;
  }

  function loadVideo(frame) {
    if (frame.classList.contains('is-loaded')) return;
    frame.classList.add('is-loaded');
    frame.replaceChildren(iframeFor(frame));
  }

  function renderPlaceholder(frame) {
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'video-placeholder';
    btn.setAttribute('aria-label', 'Visa video: ' + (frame.getAttribute('data-title') || ''));
    btn.innerHTML =
      '<span class="video-placeholder__emoji" aria-hidden="true"></span>' +
      '<span class="video-placeholder__play">' + playIcon + '</span>' +
      '<span class="video-placeholder__label">Visa video</span>' +
      '<span class="video-placeholder__note">Laddas från TikTok, som använder cookies</span>';
    btn.querySelector('.video-placeholder__emoji').textContent = frame.getAttribute('data-emoji') || '🍪';
    btn.addEventListener('click', function () { loadVideo(frame); });
    frame.replaceChildren(btn);
  }

  /* TikTok-profilen */
  var profile = document.getElementById('profile-embed');
  var profileLoaded = false;

  function loadProfile() {
    if (!profile || profileLoaded) return;
    profileLoaded = true;
    var bq = document.createElement('blockquote');
    bq.className = 'tiktok-embed';
    bq.setAttribute('cite', TIKTOK_PROFILE);
    bq.setAttribute('data-unique-id', 'bytarre');
    bq.setAttribute('data-embed-type', 'creator');
    var section = document.createElement('section');
    var a = document.createElement('a');
    a.href = TIKTOK_PROFILE; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.textContent = '@bytarre';
    section.appendChild(a); bq.appendChild(section);
    profile.replaceChildren(bq);
    var s = document.createElement('script');
    s.src = 'https://www.tiktok.com/embed.js';
    s.async = true;
    document.body.appendChild(s);
  }

  function renderProfilePlaceholder() {
    if (!profile) return;
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'profile-placeholder';
    btn.innerHTML =
      '<span class="video-placeholder__play">' + playIcon + '</span>' +
      '<span><strong>Visa våra senaste TikTok-videor</strong><br>' +
      '<small>Laddas från TikTok, som använder cookies</small></span>';
    btn.addEventListener('click', loadProfile);
    profile.replaceChildren(btn);
  }

  /* Profilen laddas först när den närmar sig skärmen – snabbare sida */
  function loadProfileWhenVisible() {
    if (!profile) return;
    if (!('IntersectionObserver' in window)) { loadProfile(); return; }
    var io = new IntersectionObserver(function (entries) {
      if (entries.some(function (e) { return e.isIntersecting; })) {
        io.disconnect();
        loadProfile();
      }
    }, { rootMargin: '400px' });
    io.observe(profile);
  }

  var frames = document.querySelectorAll('.video-frame[data-tiktok]');

  function loadAllVideos() {
    frames.forEach(loadVideo);
    loadProfileWhenVisible();
  }

  var consent = getConsent();
  if (consent === 'accepted') {
    loadAllVideos();
  } else {
    frames.forEach(renderPlaceholder);
    renderProfilePlaceholder();
    if (consent !== 'denied') showBanner();
  }

  /* ---------- Mejl ---------- */
  var subject = 'Beställning – By Tarre';
  var body = [
    'Hej!',
    '',
    'Jag skulle vilja beställa:',
    '',
    'Antal:',
    'Datum:',
    'Tillfälle (t.ex. kalas, jul, kontor):',
    'Allergier/specialkost:',
    '',
    'Mitt namn:',
    'Telefon:',
    '',
    'Hälsningar'
  ].join('\n');

  var mailBtn = document.getElementById('mail-btn');
  if (mailBtn) {
    mailBtn.href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
  }
  var gmailBtn = document.getElementById('gmail-btn');
  if (gmailBtn) {
    gmailBtn.href = 'https://mail.google.com/mail/?view=cm&fs=1&to=' + encodeURIComponent(EMAIL) +
      '&su=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
  }

  var copyBtn = document.getElementById('copy-btn');
  var copyStatus = document.getElementById('copy-status');
  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      function done(ok) {
        copyBtn.textContent = ok ? 'Kopierad ✓' : 'Kopiera adressen';
        if (copyStatus) copyStatus.textContent = ok ? 'Adressen är kopierad – klistra in den i din mejlapp.' : EMAIL;
        if (ok) setTimeout(function () { copyBtn.textContent = 'Kopiera adressen'; }, 2500);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(EMAIL).then(function () { done(true); }, function () { done(false); });
      } else {
        done(false);
      }
    });
  }
})();
