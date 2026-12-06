/* ヘッダーを常に画面の上に固定し、ヘッダーの高さだけ本文の開始位置をずらす */
{
  const header = document.querySelector('.hd');
  const setHeaderHeight = () => document.documentElement.style.setProperty('--hd-h', header.offsetHeight + 'px');
  setHeaderHeight();
  new ResizeObserver(setHeaderHeight).observe(header);
}

/* スマホ（幅768px以下）：右上のボタンで、メニューを右からスライドして出す
   メニューの中身はヘッダーのリンク（HOME〜Q&A、お問い合わせ、公式X）をそのまま写して作る */
{
  const inner = document.querySelector('.hd-in');
  const nav = document.querySelector('.hd .nav');
  const side = document.querySelector('.hd .hd-side');
  if (inner && nav) {
    document.documentElement.classList.add('has-drawer');

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'menu-btn';
    btn.setAttribute('aria-label', 'メニューを開く');
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-controls', 'drawer');
    btn.innerHTML = '<span></span><span></span><span></span>';
    inner.appendChild(btn);

    const drawer = document.createElement('div');
    drawer.className = 'drawer';
    drawer.id = 'drawer';
    drawer.inert = true;
    const links = [...nav.querySelectorAll('a')].map(a => {
      const c = a.cloneNode(true);
      c.className = 'drawer-link';
      return c.outerHTML;
    }).join('');
    const contact = side?.querySelector('.contact');
    const x = side?.querySelector('.x-link');
    drawer.innerHTML = `
      <div class="drawer-panel" role="dialog" aria-modal="true" aria-label="メニュー">
        <nav class="drawer-nav" aria-label="メインメニュー">${links}</nav>
        <div class="drawer-foot">
          ${contact ? `<a class="drawer-contact" href="${contact.href}" target="_blank" rel="noopener">お問い合わせはこちら</a>` : ''}
          ${x ? `<a class="drawer-x" href="${x.href}" target="_blank" rel="noopener"><span aria-hidden="true">X</span>公式X</a>` : ''}
        </div>
      </div>
      <div class="drawer-bg"></div>`;
    document.body.appendChild(drawer);

    const setOpen = open => {
      drawer.classList.toggle('open', open);
      drawer.inert = !open;
      btn.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', String(open));
      btn.setAttribute('aria-label', open ? 'メニューを閉じる' : 'メニューを開く');
      document.documentElement.classList.toggle('drawer-open', open);
      if (open) drawer.querySelector('a')?.focus({preventScroll: true});
    };
    btn.addEventListener('click', () => setOpen(!drawer.classList.contains('open')));
    drawer.querySelector('.drawer-bg').addEventListener('click', () => setOpen(false));
    // ページ内の移動（#news など）でもメニューを閉じる
    drawer.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setOpen(false)));
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && drawer.classList.contains('open')) { setOpen(false); btn.focus(); }
    });
    // 画面を広げてPCの表示に戻ったら閉じる
    matchMedia('(min-width:769px)').addEventListener('change', e => { if (e.matches) setOpen(false); });
  }
}
