/* ---------- industries slider (home): every industry as a card; advances gently until someone takes over ---------- */
(() => {
  const tr = document.getElementById('isl-track'), list = CONFIG.industries || []; if (!tr || !list.length) return;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const img = u => /^https:\/\/static\.wixstatic\.com\/media\/[^/?#]+$/.test(u) ? `${u}/v1/fill/w_600,h_440,al_c,q_80,enc_auto/${u.split('/media/')[1]}` : u;
  tr.innerHTML = list.map((x, i) => `<a class="isc" href="/industries/${esc(x.s)}" data-nav data-cta="trade_${esc(x.s)}"><span class="isc__img"><img src="${esc(img(x.img))}" alt="" loading="lazy" decoding="async"><span class="isc__n">${String(i + 1).padStart(2, '0')}</span></span><span class="isc__b"><b>${esc(x.t)}</b><span>${esc(x.d)}</span><em>Explore</em></span></a>`).join('');
  const prog = document.getElementById('isl-prog'), [prev, next] = document.querySelectorAll('.isl__nav button');
  const step = () => { const c = tr.querySelector('.isc'); return c ? c.getBoundingClientRect().width + 16 : 300; };
  const upd = () => { const max = tr.scrollWidth - tr.clientWidth, f = max > 0 ? tr.scrollLeft / max : 0, w = Math.min(1, Math.max(.12, tr.clientWidth / tr.scrollWidth)); prog.style.width = (w * 100) + '%'; prog.style.transform = `translateX(${(f * (1 / w - 1)) * 100}%)`; };
  tr.addEventListener('scroll', () => requestAnimationFrame(upd), { passive: true }); addEventListener('resize', upd); upd();
  const go = d => { const max = tr.scrollWidth - tr.clientWidth; let to = tr.scrollLeft + d * step() * 2; if (d > 0 && tr.scrollLeft >= max - 4) to = 0; if (d < 0 && tr.scrollLeft <= 4) to = max; tr.scrollTo({ left: to, behavior: reduceMotion ? 'auto' : 'smooth' }); };
  let timer = 0, stopped = reduceMotion, onScreen = false;
  const stop = () => { stopped = true; clearInterval(timer); };
  const arm = () => { clearInterval(timer); if (!stopped && onScreen) timer = setInterval(() => go(1), 3800); };
  prev.addEventListener('click', () => { stop(); go(-1); }); next.addEventListener('click', () => { stop(); go(1); });
  tr.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { e.preventDefault(); stop(); go(1); } if (e.key === 'ArrowLeft') { e.preventDefault(); stop(); go(-1); } });
  ['pointerdown', 'wheel', 'touchstart'].forEach(t => tr.addEventListener(t, stop, { passive: true }));
  tr.addEventListener('mouseenter', () => clearInterval(timer)); tr.addEventListener('mouseleave', arm);
  if ('IntersectionObserver' in window) new IntersectionObserver(es => es.forEach(e => { onScreen = e.isIntersecting; if (onScreen) arm(); else clearInterval(timer); }), { threshold: .4 }).observe(tr);
})();

