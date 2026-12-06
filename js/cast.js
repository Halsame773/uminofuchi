/* 海淵交信室 公式サイト：友好海淵種の紹介ページ（cast.html?id=KN-001 のように個体番号で開く） */
{
  const {FALLBACK, esc, shown, imgSrc, withFallback, loadTab} = window.KAIEN;

  // 詳細の表に並べる項目（表示名, シートの列名）
  const STATS = [['友好度', '友好度'], ['発見海域', '発見海域'], ['活動状態', '状態'], ['意思疎通', '意思疎通'], ['危険度', '危険度'], ['観測状況', '観測状況'], ['個体番号', '個体番号']];
  // 回遊海域の図：上から順に、海の層の名前と色
  const LAYERS = [['陽光層', '#91bce4'], ['薄明層', '#6da4d2'], ['夜半層', '#4f90c5'], ['宵闇層', '#4476a6'], ['暗黒層', '#345a7d'], ['深淵層', '#1e364c'], ['最深層', '#0e1822']];

  const detail = document.getElementById('cast-detail');
  const minis = document.getElementById('mini-cards');
  const dots = document.getElementById('mini-dots');
  const wantedId = new URLSearchParams(location.search).get('id') || '';

  // セルの文字を、改行ごとの段落に
  const paras = text => String(text || '').split(/\n+/).filter(Boolean).map(t => `<p>${esc(t)}</p>`).join('');
  // 「a.png, b.png」のような並びをファイル名の配列に
  const list = text => String(text || '').split(/[,、\n]+/).map(t => t.trim()).filter(Boolean);

  function render(rows) {
    const items = rows.filter(r => shown(r) && r['個体番号']);
    if (!items.length) { detail.innerHTML = '<p class="cd-empty">ただいま準備中です。</p>'; return; }
    const c = items.find(r => r['個体番号'] === wantedId) || items[0];
    document.title = `${c['名前']}｜友好海淵種｜海淵交信室`;

    // シートに指定のない写真は、代わりの画像を出さずに「なし」と表示する
    const photo = imgSrc(c['写真']);
    const gallery = list(c['ギャラリー']).map(imgSrc).filter(Boolean);
    const none = '<div class="none">なし</div>';
    const hits = list(c['回遊海域']);

    detail.innerHTML = `
      <header class="cd-name">
        <h1>${esc(c['名前'])}</h1>
        <p lang="la">${esc(c['学名'])}</p>
      </header>
      <div class="cd-row">
        <figure class="cd-photo">${photo ? `<img class="photo" src="${esc(photo)}" alt="${esc(c['名前'])}">` : none}
          ${photo && c['撮影'] ? `<figcaption>撮影：${esc(c['撮影'])}</figcaption>` : ''}</figure>
        <div class="cd-text">${c['生態'] ? `<p class="cd-label">【生態】</p>${paras(c['生態'])}` : ''}</div>
      </div>
      <div class="cd-row">
        <dl class="cd-stats">${STATS.map(([label, key]) => `<div><dt>${esc(label)}：</dt><dd>${esc(c[key] || '—')}</dd></div>`).join('')}</dl>
        <div class="cd-gallery" aria-roledescription="スライド" aria-label="${esc(c['名前'])}の写真">
          ${gallery.length ? `<img class="photo" src="${esc(gallery[0])}" alt="${esc(c['名前'])}の写真 1枚目">` : none}
          ${gallery.length > 1 ? `<button type="button" class="prev" aria-label="前の写真"></button><button type="button" class="next" aria-label="次の写真"></button>` : ''}
        </div>
      </div>
      <div class="cd-row">
        <figure class="cd-area">
          <figcaption>回遊海域</figcaption>
          <div class="layers">
            ${LAYERS.map(([name, color]) => `<div class="layer${hits.includes(name) ? ' hit' : ''}"><span class="bar" style="background:${color}"></span><span class="lname">${name}</span></div>`).join('')}
            <img class="ruins" src="images/area-ruins.png" alt="">
          </div>
          ${hits.length ? `<p class="sr">主な回遊海域：${esc(hits.join('、'))}</p>` : ''}
        </figure>
        <div class="cd-text">${paras(c['目撃情報'])}</div>
      </div>`;
    // ファイルが見つからない写真も「なし」に置きかえる
    withFallback(detail, img => { img.closest('figure')?.querySelector('figcaption')?.remove(); img.insertAdjacentHTML('afterend', none); img.remove(); });

    // 写真の切り替え
    const g = detail.querySelector('.cd-gallery');
    if (g && gallery.length > 1) {
      let i = 0;
      const img = g.querySelector('img');
      const show = d => { i = (i + d + gallery.length) % gallery.length; img.src = gallery[i]; img.alt = `${c['名前']}の写真 ${i + 1}枚目`; };
      g.querySelector('.prev').addEventListener('click', () => show(-1));
      g.querySelector('.next').addEventListener('click', () => show(1));
    }

    // 下のほかの海淵種カード
    minis.innerHTML = items.map(m => {
      const src = imgSrc(m['画像']);
      const cur = m === c;
      return `<a class="mini${cur ? ' current' : ''}" href="cast.html?id=${encodeURIComponent(m['個体番号'])}"${cur ? ' aria-current="page"' : ''} aria-label="${esc(m['名前'])}（${esc(m['個体番号'])}）">
        ${src ? `<img class="photo" src="${esc(src)}" alt="">` : ''}
        <span>${esc(m['個体番号'])}</span></a>`;
    }).join('');
    withFallback(minis, img => img.remove());
    dots.innerHTML = items.map((m, k) => `<button type="button" aria-label="${k + 1}体目" aria-current="${m === c}"></button>`).join('');
    // ページ全体は動かさず、カードの列の中だけを横に動かす
    const center = (el, smooth) => el && minis.scrollTo({left: minis.scrollLeft + el.getBoundingClientRect().left - minis.getBoundingClientRect().left - (minis.clientWidth - el.offsetWidth) / 2, behavior: smooth ? 'smooth' : 'auto'});
    [...dots.children].forEach((b, k) => b.addEventListener('click', () => center(minis.children[k], true)));
    window.KAIEN.carousel?.(minis, items.indexOf(c));
    center(minis.querySelector('.current'), false);
  }

  render(FALLBACK.cast);
  loadTab('cast').then(render).catch(err => console.warn('シートを読めなかったので、内蔵データで表示しています', err.message));
}
