const youtubeId = (url) =>
  (/(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/))([\w-]{11})/.exec(url) || [])[1] || null;

const isFacebook = (url) => /^https:\/\/(?:[\w-]+\.)?facebook\.com\/(?:reel\/\d+|watch\/?\?(?:.*&)?v=\d+|[^/?]+\/videos\/)/.test(url);

const isTiktok = (url) => /^https:\/\/(?:www\.)?tiktok\.com\/@[\w.-]+\/video\/\d+/.test(url);

const embedUrl = (url) => {
  const youtube = youtubeId(url);
  if (youtube) return `https://www.youtube-nocookie.com/embed/${youtube}?autoplay=1&rel=0&playsinline=1`;
  if (isFacebook(url)) return `https://www.facebook.com/plugins/video.php?${new URLSearchParams({ href: url, show_text: 'false', autoplay: 'true', mute: 'false' })}`;
  return null;
};

if (typeof module !== 'undefined') module.exports = { youtubeId, isFacebook, isTiktok, embedUrl };
else {
  const bench = document.querySelector('[data-bench]');
  const tabs = [...bench.querySelectorAll('[role="tab"]')];
  const resets = new Map();
  const PLAY_ICON = '<svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true"><path d="M7 4v16l13-8z" fill="currentColor"/></svg>';

  const setProgress = (p) => bench.style.setProperty('--progress', p);

  const stopAll = (except) => resets.forEach((reset, slot) => { if (slot !== except) reset(); });

  document.querySelectorAll('[data-video]').forEach((slot) => {
    const video = (window.VIDEOS || {})[slot.dataset.video];
    if (!video) return;
    const title = document.querySelector(`[data-title="${slot.dataset.video}"]`);
    if (video.titre) title.textContent = video.titre;
    const id = youtubeId(video.src || '');
    let cover = slot.querySelector('img');
    const poster = video.poster || (id && `https://i.ytimg.com/vi/${id}/hqdefault.jpg`);
    if (poster) { cover.src = poster; cover.alt = ''; cover.style.objectPosition = ''; }
    if (!video.src) return;
    const embed = embedUrl(video.src);
    if (video.poster) {
      // the cover has the video's own shape, a Reel link does not tell it
      const image = cover;
      const fit = () => slot.classList.toggle('is-vertical', image.naturalHeight > image.naturalWidth);
      image.addEventListener('load', fit);
      if (image.complete) fit();
    } else slot.classList.toggle('is-vertical', video.src.includes('/shorts/'));

    slot.classList.add('is-ready');
    if (isTiktok(video.src)) {
      // TikTok's embedded player only shows an advert for its app, so the video opens there
      const link = document.createElement('a');
      link.className = 'play play--out';
      link.dataset.keep = '';
      link.href = video.src;
      link.target = '_blank';
      link.rel = 'noopener';
      link.setAttribute('aria-label', `Voir sur TikTok, nouvel onglet : ${title.textContent}`);
      link.innerHTML = `${PLAY_ICON}<span>Voir sur TikTok</span>`;
      slot.append(link);
      return;
    }
    if (!poster && !embed) {
      // no cover supplied: the file's own first frame stands in
      const frame = document.createElement('video');
      Object.assign(frame, { src: `${video.src}#t=0.1`, preload: 'metadata', muted: true, playsInline: true, tabIndex: -1 });
      frame.setAttribute('aria-hidden', 'true');
      cover.replaceWith(frame);
      cover = frame;
    }

    const play = document.createElement('button');
    play.type = 'button';
    play.className = 'play';
    play.dataset.keep = '';
    play.setAttribute('aria-label', `Lire la vidéo : ${title.textContent}`);
    play.innerHTML = PLAY_ICON;
    slot.append(play);

    let player = null;
    resets.set(slot, () => {
      if (!player) return;
      if (player.pause) player.pause();
      player.remove();
      player = null;
      play.hidden = false;
      if (bench.contains(slot)) setProgress(0);
    });

    play.addEventListener('click', () => {
      stopAll(slot);
      if (embed) {
        player = document.createElement('iframe');
        player.src = embed;
        player.allowFullscreen = true;
        player.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
        player.referrerPolicy = 'strict-origin-when-cross-origin';
        player.title = title.textContent;
      } else {
        player = document.createElement('video');
        Object.assign(player, { src: video.src, controls: true, playsInline: true });
        player.setAttribute('aria-label', title.textContent);
        // shortcut: the playhead follows MP4 files only, load the YouTube IFrame API if it must follow embeds too
        if (bench.contains(slot)) player.addEventListener('timeupdate', () => { if (player && player.duration) setProgress(player.currentTime / player.duration); });
        player.addEventListener('error', () => {
          const note = slot.querySelector('.soon');
          note.textContent = 'Cette vidéo ne se charge pas';
          slot.classList.remove('is-ready');
          resets.get(slot)();
          play.remove();
        });
      }
      player.className = 'player';
      player.dataset.keep = '';
      slot.append(player);
      play.hidden = true;
      player.focus();
      if (player.play) player.play().catch(() => {});
    });
  });

  const movePlayhead = (tab) => {
    const lane = bench.querySelector('.tracks').getBoundingClientRect();
    const clip = tab.getBoundingClientRect();
    bench.style.setProperty('--clip-x', `${clip.left - lane.left}px`);
    bench.style.setProperty('--clip-w', `${clip.width}px`);
  };

  const select = (tab) => {
    stopAll();
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute('aria-selected', on);
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
    setProgress(0);
    movePlayhead(tab);
  };

  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => select(tab));
    tab.addEventListener('keydown', (e) => {
      const next = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
      if (next === undefined) return;
      e.preventDefault();
      const target = tabs[(next + tabs.length) % tabs.length];
      select(target);
      target.focus();
    });
  });
  select(tabs[0]);
  new ResizeObserver(() => movePlayhead(tabs.find((t) => t.tabIndex === 0))).observe(bench);
}
