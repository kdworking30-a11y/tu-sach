/* Background music, one piece for each kind of book: starts at the first touch, goes softer while someone speaks in a film,
   rests between two rounds, remembers where it was from page to page. tools/nhac/ghep.py puts it into the pages; the pieces: tools/nhac/ban_nhac.py. */
(() => {
  const LOAI = document.currentScript.dataset.loai, TO = 0.42, NHO = 'dau-muc-nhac', CHO = 'nhac-luc-' + LOAI, NGHI = 9; // seconds of rest
  const kho = (s, k, v) => { try { return v === undefined ? s.getItem(k) : s.setItem(k, v); } catch (e) { return null; } };
  let tai = null, on = kho(localStorage, NHO) !== '0', ctx = null, gain = null, hen = 0;
  const a = new Audio(), dau = +(kho(sessionStorage, CHO) || 0);
  const nut = document.createElement('button'); nut.type = 'button'; nut.id = 'nut-nhac'; nut.textContent = '♪';
  nut.style.cssText = `position:fixed;${LOAI === 'cau' ? 'right' : 'left'}:10px;z-index:${LOAI === 'cau' ? 3 : 95};width:44px;height:44px;padding:0;border-radius:50%;border:1.5px solid #23201e;background:#fffdf6;color:#23201e;font:600 21px/1 Georgia,serif;cursor:pointer;top:64px`;
  const ve = () => { nut.style.opacity = on ? 0.92 : 0.6; nut.style.textDecoration = on ? 'none' : 'line-through'; nut.setAttribute('aria-pressed', on); nut.setAttribute('aria-label', on ? 'Tắt nhạc nền' : 'Bật nhạc nền'); };
  const noi = () => { try { return !!(window.GIONG && window.GIONG.busy) || (typeof PHIM !== 'undefined' && PHIM.Giong && PHIM.Giong.busy); } catch (e) { return false; } };
  const dia = location.protocol === 'file:';   // opened from a folder: no fetch and no WebAudio there, the volume of the player itself
  async function phat() {
    if (!on || document.hidden) return;
    if (dia) { if (!a.src) { a.src = `nhac/nhac-${LOAI}.mp3`; a.volume = 0; if (dau) a.currentTime = dau; } if (!hen && a.paused) a.play().catch(() => {}); return; }
    if (!ctx) { ctx = new (window.AudioContext || window.webkitAudioContext)(); gain = ctx.createGain(); gain.gain.value = 0; ctx.createMediaElementSource(a).connect(gain).connect(ctx.destination); }
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
    // fetched whole: a plain server cannot start in the middle of a file
    tai = tai || fetch(`nhac/nhac-${LOAI}.mp3`).then((r) => { if (!r.ok) throw Error(r.status); return r.blob(); }).then((b) => { a.src = URL.createObjectURL(b); if (dau) a.currentTime = dau; });
    try { await tai; } catch (e) { tai = null; return; }
    if (hen || !a.paused || !on || document.hidden) return; try { await a.play(); } catch (e) { /* not touched yet */ }
  }
  a.onended = () => { kho(sessionStorage, CHO, 0); hen = setTimeout(() => { hen = 0; a.currentTime = 0; phat(); }, NGHI * 1000); };
  setInterval(() => { const v = !on ? 0 : noi() ? TO * 0.34 : TO; if (dia) { a.volume += (v - a.volume) * (v < a.volume ? 0.5 : 0.12); if (!a.paused) kho(sessionStorage, CHO, a.currentTime.toFixed(1)); return; } if (!ctx) return; gain.gain.setTargetAtTime(v, ctx.currentTime, noi() ? 0.12 : 0.7); if (!a.paused) kho(sessionStorage, CHO, a.currentTime.toFixed(1)); }, 120);
  nut.onclick = (e) => { e.stopPropagation(); on = !on; kho(localStorage, NHO, on ? '1' : '0'); ve(); if (on) phat(); else a.pause(); };
  for (const k of ['pointerup', 'keydown']) addEventListener(k, (e) => { if (!nut.contains(e.target)) phat(); }, true);
  document.addEventListener('visibilitychange', () => { if (document.hidden) a.pause(); else phat(); });
  ve(); document.body.append(nut); window.__nhac = { a, get on() { return on; }, get to() { return gain ? gain.gain.value : 0; }, noi };
})();
