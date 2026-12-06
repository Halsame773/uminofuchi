/* カードの列（告知・海淵種）：4枚以上のときは横に流れる列にして、左右の端をフェードさせる。
   マウスでは横にドラッグして動かせる（指では普通にスワイプ）。少し動かしただけのときはクリックとして扱う。
   使い方：window.KAIEN.carousel(列の要素, 最初に真ん中に置くカードの番号) */
(() => {
  const MANY = 4;
  const ready = new WeakSet();

  const centerOn = (box, i, behavior = 'auto') => {
    const cards = [...box.children];
    const el = cards[Math.max(0, Math.min(cards.length - 1, i))];
    if (!el) return;
    // 列の中での位置を、画面上の位置の差から求める（offsetLeft は列の外側が基準になることがあるため）
    const left = box.scrollLeft + el.getBoundingClientRect().left - box.getBoundingClientRect().left - (box.clientWidth - el.offsetWidth) / 2;
    box.scrollTo({left, behavior});
  };
  const nearest = box => {
    const mid = box.getBoundingClientRect().left + box.clientWidth / 2;
    let best = 0, d = Infinity;
    [...box.children].forEach((c, i) => {
      const r = c.getBoundingClientRect(), k = Math.abs(r.left + r.width / 2 - mid);
      if (k < d) { d = k; best = i; }
    });
    return best;
  };

  // カード1枚の幅と間隔から、列の幅・左右の余白・フェードの幅を決める
  const layout = box => {
    const many = box.children.length >= MANY;
    box.classList.toggle('many', many);
    box.style.removeProperty('padding-inline');
    box.style.removeProperty('--fade');
    box.style.removeProperty('width');
    if (!many) return;
    const card = box.children[0];
    const cw = card.offsetWidth;
    const gap = parseFloat(getComputedStyle(box).columnGap) || 0;
    // 真ん中に3枚、その左右に半分ずつ見える幅（画面が狭いときは画面いっぱい）
    box.style.width = `min(100%, ${4 * (cw + gap)}px)`;
    const side = Math.max(0, (box.clientWidth - cw) / 2);
    box.style.paddingInline = side + 'px';
    box.style.setProperty('--fade', Math.min(cw / 2 + gap, side) + 'px');
  };

  const carousel = (box, start) => {
    if (!box) return;
    layout(box);
    if (box.classList.contains('many')) {
      const n = box.children.length;
      requestAnimationFrame(() => centerOn(box, start ?? Math.min(1, n - 1)));
    }
    if (ready.has(box)) return;
    ready.add(box);

    new ResizeObserver(() => {
      const i = nearest(box);
      layout(box);
      if (box.classList.contains('many')) centerOn(box, i);
    }).observe(box.parentElement);

    // マウスで横にドラッグ
    let down = null, moved = false;
    box.addEventListener('pointerdown', e => {
      if (e.pointerType !== 'mouse' || e.button !== 0 || !box.classList.contains('many')) return;
      down = {x: e.clientX, left: box.scrollLeft};
      moved = false;
    });
    window.addEventListener('pointermove', e => {
      if (!down) return;
      const dx = e.clientX - down.x;
      if (!moved && Math.abs(dx) > 6) {
        moved = true;
        box.classList.add('dragging');
      }
      if (moved) box.scrollLeft = down.left - dx;
    });
    window.addEventListener('pointerup', () => {
      if (!down) return;
      down = null;
      if (moved) {
        box.classList.remove('dragging');
        // 指を離したら、いちばん真ん中に近いカードを正面に寄せる
        centerOn(box, nearest(box), 'smooth');
        // ドラッグの直後に起きるクリックは無視する
        setTimeout(() => { moved = false; }, 0);
      }
    });
    box.addEventListener('click', e => { if (moved) { e.preventDefault(); e.stopPropagation(); } }, true);
    box.addEventListener('dragstart', e => e.preventDefault());
  };

  window.KAIEN = Object.assign(window.KAIEN || {}, {carousel});
})();
