/* 海淵交信室 公式サイト：深海の演出（試作）
   1. 深度計：スクロールに合わせて「陽光層 → 最深層」を表示し、画面の四隅を少しずつ暗くする
   2. 水中の粒：キービジュアルに光の筋と泡、暗い背景の欄にマリンスノー
   3. ふわっと表示：見出しやカードを、画面に入る少し前から浮かび上がらせる（読む速度を追い越さないよう早めに出す）
   「動きを減らす」設定の人には、2と3を行わない（深度計は表示だけする） */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const LAYERS = [
    ['陽光層', '#91bce4'], ['薄明層', '#6da4d2'], ['夜半層', '#4f90c5'], ['宵闇層', '#4476a6'],
    ['暗黒層', '#345a7d'], ['深淵層', '#1e364c'], ['最深層', '#0e1822']
  ];

  /* ---------- 1. 深度計 ---------- */
  const shade = document.createElement('div');
  shade.className = 'fx-shade';
  shade.setAttribute('aria-hidden', 'true');
  const gauge = document.createElement('div');
  gauge.className = 'fx-depth';
  gauge.setAttribute('aria-hidden', 'true');
  gauge.innerHTML = `
    <span class="fx-depth-cap">DEPTH</span>
    <span class="fx-depth-track"><b class="fx-depth-pin"></b></span>
    <span class="fx-depth-no"><em></em><small>/07</small></span>
    <span class="fx-depth-name"></span>`;
  document.body.append(shade, gauge);
  const pin = gauge.querySelector('.fx-depth-pin');
  const name = gauge.querySelector('.fx-depth-name');
  const no = gauge.querySelector('.fx-depth-no em');
  const zones = [...document.querySelectorAll('[data-depth]')];
  let idle;
  const onScroll = () => {
    let p, i;
    if (zones.length) {
      // トップページ：欄ごとに1層（data-depth="1〜7"）。画面の真ん中の高さにある欄の層を出す
      const mid = innerHeight / 2;
      let k = -1;
      zones.forEach((z, n) => { if (z.getBoundingClientRect().top <= mid) k = n; });
      // ページの一番下まで来たら、最後の欄（フッター）にする
      if (innerHeight + scrollY >= document.documentElement.scrollHeight - 2) k = zones.length - 1;
      if (k < 0) {
        i = -1; p = 0;
      } else {
        const r = zones[k].getBoundingClientRect();
        const frac = k === zones.length - 1 ? 1 : Math.min(1, Math.max(0, (mid - r.top) / r.height));
        i = +zones[k].dataset.depth - 1;
        p = (i + frac) / LAYERS.length;
      }
    } else {
      const max = document.documentElement.scrollHeight - innerHeight;
      p = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
      i = Math.min(LAYERS.length - 1, Math.floor(p * LAYERS.length));
    }
    pin.style.top = (p * 100) + '%';
    const label = i < 0 ? '海面' : LAYERS[i][0];
    if (name.textContent !== label) {
      name.textContent = label;
      no.textContent = String(i + 1).padStart(2, '0');
      // 層が変わったときだけ、名前をそっと入れ替える
      name.classList.remove('swap'); void name.offsetWidth; name.classList.add('swap');
    }
    shade.style.opacity = (p * 0.7).toFixed(3);
    // 狭い画面では、スクロール中だけ小さく出す
    gauge.classList.add('moving');
    clearTimeout(idle);
    idle = setTimeout(() => gauge.classList.remove('moving'), 1400);
  };
  addEventListener('scroll', () => requestAnimationFrame(onScroll), {passive: true});
  addEventListener('resize', onScroll);
  onScroll();
  gauge.classList.remove('moving');

  /* ---------- 2. 水中の粒 ---------- */
  // ぼかした光の点を1枚だけ作っておき、それを大きさと濃さを変えて描く（線で描くより柔らかく見える）
  const sprite = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    r.addColorStop(0, 'rgba(235,246,255,1)'); r.addColorStop(.35, 'rgba(215,235,255,.55)'); r.addColorStop(1, 'rgba(200,225,255,0)');
    g.fillStyle = r; g.fillRect(0, 0, 64, 64); return c;
  })();
  const ring = (() => {
    // 泡：中は透けて、縁だけがうっすら光る
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 14, 32, 32, 30);
    r.addColorStop(0, 'rgba(230,245,255,0)'); r.addColorStop(.75, 'rgba(230,245,255,.35)'); r.addColorStop(1, 'rgba(230,245,255,0)');
    g.fillStyle = r; g.fillRect(0, 0, 64, 64);
    const h = g.createRadialGradient(24, 22, 0, 24, 22, 7);
    h.addColorStop(0, 'rgba(255,255,255,.7)'); h.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = h; g.fillRect(0, 0, 64, 64); return c;
  })();
  const makeLayer = (host, kind) => {
    const cv = document.createElement('canvas');
    cv.className = 'fx-canvas';
    cv.setAttribute('aria-hidden', 'true');
    host.classList.add('fx-host');
    host.appendChild(cv);
    const ctx = cv.getContext('2d');
    let w = 0, h = 0, parts = [], on = false, last = 0;
    const rnd = (a, b) => a + Math.random() * (b - a);
    const spawn = anywhere => {
      if (kind === 'bubble') {
        const near = Math.random() < .15;  // 手前の泡は大きく、ぼんやり
        return {x: rnd(0, w), y: anywhere ? rnd(0, h) : h + 20, r: near ? rnd(7, 12) : rnd(2, 5), v: near ? rnd(26, 40) : rnd(10, 24),
                ph: rnd(0, 6.3), a: near ? rnd(.12, .22) : rnd(.35, .7), img: near ? sprite : ring};
      }
      const near = Math.random() < .12;
      return {x: rnd(0, w), y: anywhere ? rnd(0, h) : -10, r: near ? rnd(5, 9) : rnd(1, 2.6), v: near ? rnd(8, 14) : rnd(3, 8),
              ph: rnd(0, 6.3), a: near ? rnd(.05, .1) : rnd(.15, .45), img: sprite};
    };
    const resize = () => {
      const dpr = Math.min(2, devicePixelRatio || 1);
      w = host.clientWidth; h = host.clientHeight;
      cv.width = w * dpr; cv.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = kind === 'bubble' ? Math.round(w / 70) : Math.min(90, Math.round(w * h / 14000));
      parts = Array.from({length: n}, () => spawn(true));
    };
    const draw = t => {
      if (!on) return;
      const dt = Math.min(.05, (t - last) / 1000 || 0); last = t;
      ctx.clearRect(0, 0, w, h);
      for (const q of parts) {
        q.ph += dt;
        let x, fade;
        if (kind === 'bubble') {
          q.y -= q.v * dt;
          x = q.x + Math.sin(q.ph * 1.3) * 5;
          fade = Math.min(1, q.y / (h * .35), (h - q.y) / 60);  // 下から現れて、上の方で消えていく
          if (q.y < -20) Object.assign(q, spawn(false));
        } else {
          q.y += q.v * dt;
          x = q.x + Math.sin(q.ph * .5) * 10;
          fade = Math.min(1, (q.y + 10) / 80, (h - q.y) / 80);
          if (q.y > h + 10) Object.assign(q, spawn(false));
        }
        ctx.globalAlpha = Math.max(0, q.a * fade);
        ctx.drawImage(q.img, x - q.r, q.y - q.r, q.r * 2, q.r * 2);
      }
      ctx.globalAlpha = 1;
      requestAnimationFrame(draw);
    };
    resize();
    new ResizeObserver(resize).observe(host);
    // 画面に見えている間だけ動かす
    new IntersectionObserver(([e]) => {
      const was = on; on = e.isIntersecting && !document.hidden;
      if (on && !was) { last = performance.now(); requestAnimationFrame(draw); }
    }).observe(host);
  };
  if (!reduce) {
    document.querySelectorAll('.hero').forEach(el => {
      // 水面から差す光：ぼかした帯を、ゆっくり揺らす
      const rays = document.createElement('div');
      rays.className = 'fx-rays';
      rays.setAttribute('aria-hidden', 'true');
      rays.innerHTML = '<i></i><i></i><i></i><i></i>';
      el.appendChild(rays);
      makeLayer(el, 'bubble');
    });
    document.querySelectorAll('.world, .aby, .qa, .cd, .nf').forEach(el => makeLayer(el, 'snow'));
  }

  /* ---------- 3. ふわっと表示 ---------- */
  if (!reduce && 'IntersectionObserver' in window) {
    const targets = [...document.querySelectorAll(
      'main .ttl, .next-card, .world-body, .cards, .cast-grid, .about-body, .faq, .article, .news-others, .cd-name, .cd-row, .cd-others, .greet-title, .greet-text, .gd-block, .gd-more, .nf-in'
    )];
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    // 画面の下端より少し手前（画面の高さの25%ぶん）で出し始めるので、読む前に表示が終わる
    }), {rootMargin: '0px 0px 25% 0px'});
    targets.forEach(el => {
      // 読み込んだ時点で画面より上・画面内にあるものは、最初から表示しておく
      if (el.getBoundingClientRect().top < innerHeight * 1.25) return;
      el.classList.add('rv');
      io.observe(el);
    });
  }
})();
