// 背景音樂：瀏覽器不准自動出聲，訪客第一次點畫面才開始；換頁接著播，記住靜音與音量
(() => {
  const box = document.querySelector('.player'), btn = box.querySelector('button'),
        vol = box.querySelector('input'), bgm = document.getElementById('bgm');
  const save = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
  const load = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  let muted = load('bgm-muted') === '1', level = Number(load('bgm-vol') ?? 40), ctx, gain;
  vol.value = level;
  const paint = () => {
    const on = !muted && !bgm.paused;
    box.classList.toggle('on', on);
    btn.setAttribute('aria-pressed', on);
    btn.querySelector('span').textContent = on ? '靜音' : '音樂';
  };
  // 用 GainNode 調音量（iPhone 不理會 audio.volume）
  const setLevel = () => { if (gain) gain.gain.value = level / 100; else bgm.volume = level / 100; };
  async function start() {
    if (muted) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!ctx && AC) {
        ctx = new AC(); gain = ctx.createGain();
        ctx.createMediaElementSource(bgm).connect(gain).connect(ctx.destination);
      }
      setLevel();
      if (ctx && ctx.state !== 'running') ctx.resume();
      if (bgm.paused) {
        const t = Number(sessionStorage.getItem('bgm-time') || 0);
        if (t && bgm.readyState === 0) bgm.addEventListener('loadedmetadata', () => { bgm.currentTime = t; }, { once: true });
        await bgm.play();
      }
    } catch (e) { /* 被瀏覽器擋下，等下一次點擊 */ }
    paint();
  }
  btn.addEventListener('click', () => {
    muted = box.classList.contains('on');
    save('bgm-muted', muted ? '1' : '0');
    if (muted) { bgm.pause(); paint(); } else start();
  });
  vol.addEventListener('input', () => { level = Number(vol.value); save('bgm-vol', level); setLevel(); });
  const first = e => {
    if (box.contains(e.target)) return;
    removeEventListener('click', first); removeEventListener('keydown', first);
    start();
  };
  addEventListener('click', first); addEventListener('keydown', first);
  addEventListener('pagehide', () => { if (!bgm.paused) sessionStorage.setItem('bgm-time', bgm.currentTime); });
  addEventListener('pageshow', paint);
  bgm.addEventListener('play', paint); bgm.addEventListener('pause', paint);
})();
