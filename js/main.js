/* 海淵交信室 公式サイト：トップページ・告知の記事ページの、カードと一覧の表示 */
{
  const {FALLBACK, esc, shown, imgSrc, withFallback, safeLink, fmtDate, newsUrl, loadTab} = window.KAIEN;

  // 海淵種カードに並べる項目（シートの列名）
  const CAST_STATS = ['友好度', '発見海域', '意思疎通', '危険度', '観測状況', '個体番号'];

  /* ---------- 背景動画：動きを減らす設定の人には止めて、静止画を見せる ---------- */
  const heroVideo = document.querySelector('.hero-video');
  if (heroVideo && matchMedia('(prefers-reduced-motion: reduce)').matches) heroVideo.pause();

  /* ---------- 告知 ---------- */
  const newsBox = document.getElementById('news-cards');
  const dotsBox = document.getElementById('news-dots');
  const pastBox = document.getElementById('news-past');
  const pastBtn = document.getElementById('news-more');
  // 記事ページでは、今開いている記事のカードに印をつける
  const currentId = new URLSearchParams(location.search).get('id');
  const isMini = newsBox && newsBox.classList.contains('mini-news');
  const cardFile = n => String(n['画像']).trim() === 'logo' || !imgSrc(n['画像']) ? 'images/news-logo.jpg' : imgSrc(n['画像']);
  // シートの「リンク」に外部のURLがあればそちらへ、なければ記事ページへ
  const cardHref = n => safeLink(n['リンク']) || newsUrl(n);
  // 日付（A.S.349/12/01 など）の新しい順に並べる。日付が読めない行は後ろへ
  const dateKey = n => {
    const m = String(n['日付'] ?? '').match(/(\d+)\D+(\d+)\D+(\d+)/);
    return m ? (+m[1]) * 10000 + (+m[2]) * 100 + (+m[3]) : -1;
  };
  function renderNews(rows) {
    if (!newsBox) return;
    const items = rows.filter(shown).sort((a, b) => dateKey(b) - dateKey(a));
    const cur = window.KAIEN.currentNews;
    newsBox.innerHTML = items.map(n => {
      const here = cur && n === cur;
      if (isMini) {
        return `<a class="nc-mini${here ? ' current' : ''}" href="${esc(cardHref(n))}"${here ? ' aria-current="page"' : ''}>
          <img class="photo" src="${esc(cardFile(n))}" alt="">
          <span>${esc(n['タイトル1行目'])}${n['タイトル2行目'] ? '<br>' + esc(n['タイトル2行目']) : ''}</span>
        </a>`;
      }
      return `<a class="nc" href="${esc(cardHref(n))}">
        <div class="pic"><img class="photo" src="${esc(cardFile(n))}" alt=""></div>
        <time>${esc(n['日付'])}</time>
        <h3>${esc(n['タイトル1行目'])}${n['タイトル2行目'] ? '<br>' + esc(n['タイトル2行目']) : ''}</h3>
        <span class="more" aria-hidden="true">Show more→</span>
      </a>`;
    }).join('');
    // 画像が見つからないときは、海淵交信室のロゴ画像に切り替える
    withFallback(newsBox, img => { img.src = 'images/news-logo.jpg'; });
    dotsBox.innerHTML = items.map((n, i) =>
      `<button type="button" aria-label="${i + 1}件目の告知" aria-current="false"></button>`).join('');
    [...dotsBox.children].forEach((b, i) => b.addEventListener('click', () => showNews(i)));
    const ci = items.indexOf(cur);
    window.KAIEN.carousel?.(newsBox, ci >= 0 ? ci : undefined);
    if (ci >= 0) requestAnimationFrame(() => showNews(ci, 'auto'));
    markNews();
    renderPast(items);
  }
  // 「過去の告知を見る」で開く一覧（帯に入りきらない文は「…」で省略し、カーソルを合わせると全文が出る）
  const lineText = n => n['一覧の文'] || n['記事タイトル'] || [n['タイトル1行目'], n['タイトル2行目']].filter(Boolean).join(' ');
  function renderPast(items) {
    if (!pastBox) return;
    pastBox.innerHTML = items.map((n, i) => `<li class="nl${i % 2 ? ' alt' : ''}">
      <a href="${esc(cardHref(n))}">
        <time>${esc(fmtDate(n['日付']))}</time>
        <span class="txt" title="${esc(lineText(n))}">${esc(lineText(n))}</span>
        <span class="more" aria-hidden="true">more→</span>
      </a>
    </li>`).join('');
  }
  if (pastBtn && pastBox) pastBtn.addEventListener('click', () => {
    const open = pastBtn.getAttribute('aria-expanded') !== 'true';
    pastBtn.setAttribute('aria-expanded', String(open));
    // 開閉はCSSのスライドアニメーション（.open）。閉じているあいだは中のリンクに移動できないようにする
    const wrap = document.getElementById('news-past-wrap');
    wrap.classList.toggle('open', open);
    wrap.inert = !open;
    pastBtn.textContent = open ? '過去の告知を閉じる' : '過去の告知を見る';
  });
  function showNews(i, behavior = 'smooth') {
    const cards = [...newsBox.children];
    if (!cards.length) return;
    i = Math.max(0, Math.min(cards.length - 1, i));
    const left = newsBox.scrollLeft + cards[i].getBoundingClientRect().left - newsBox.getBoundingClientRect().left - (newsBox.clientWidth - cards[i].offsetWidth) / 2;
    newsBox.scrollTo({left, behavior});
  }
  function markNews() {
    if (!newsBox) return;
    const cards = [...newsBox.children], dots = [...dotsBox.children];
    const box = newsBox.getBoundingClientRect(), mid = box.left + box.width / 2;
    let best = 0, d = Infinity;
    cards.forEach((c, i) => { const r = c.getBoundingClientRect(), k = Math.abs(r.left + r.width / 2 - mid); if (k < d) { d = k; best = i; } });
    dots.forEach((b, i) => b.setAttribute('aria-current', String(i === best)));
  }
  if (newsBox) newsBox.addEventListener('scroll', () => requestAnimationFrame(markNews), {passive: true});
  window.addEventListener('resize', markNews);
  if (newsBox) newsBox.addEventListener('keydown', e => {
    const cur = [...dotsBox.children].findIndex(b => b.getAttribute('aria-current') === 'true');
    if (e.key === 'ArrowRight') { e.preventDefault(); showNews(cur + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); showNews(cur - 1); }
  });

  /* ---------- 海淵種 ---------- */
  const castBox = document.getElementById('cast-cards');
  function renderCast(rows) {
    if (!castBox) return;
    castBox.innerHTML = rows.filter(shown).map(c => {
      const src = imgSrc(c['画像']);
      // カードを押すと、その海淵種の紹介ページが開く
      return `<a class="cast" href="cast.html?id=${encodeURIComponent(c['個体番号'])}" aria-label="${esc(c['名前'])}の紹介を見る">
        ${src ? `<img class="photo" src="${esc(src)}" alt="${esc(c['名前'])}">` : ''}
        ${c['状態'] ? `<p class="status"><span>${esc(c['状態'])}</span></p>` : ''}
        <dl>${CAST_STATS.map(k => `<dt>${esc(k)}：</dt><dd>${esc(c[k] || '—')}</dd>`).join('')}</dl>
        <h3>${esc(c['名前'])}</h3>
        <p class="sci" lang="la">${esc(c['学名'])}</p>
      </a>`;
    }).join('');
    // 画像が見つからないときは、写真の枠ごと隠す
    withFallback(castBox, img => img.remove());
    // トップの海淵種カードは横スクロールにせず、1行3枚で下へ並べて全部表示する
  }

  /* ---------- よくあるご質問 ---------- */
  const faqBox = document.getElementById('faq');
  function renderFaq(rows) {
    if (!faqBox) return;
    const items = rows.filter(r => shown(r) && r['質問']);
    faqBox.innerHTML = items.length
      ? items.map(f => `<div class="item"><p class="q">Q.${esc(f['質問'])}</p>${f['回答'] ? `<p class="a">A.${esc(f['回答'])}</p>` : ''}</div>`).join('')
      : '<p class="empty">ただいま準備中です。</p>';
  }

  /* ---------- 表示 ---------- */
  // 記事ページ（js/article.js）が先に読み込まれていれば、告知を受け取るたびに記事も描き直す
  const onNews = rows => { if (window.KAIEN.renderArticle) window.KAIEN.renderArticle(rows); renderNews(rows); };
  onNews(FALLBACK.news);
  renderCast(FALLBACK.cast);
  renderFaq(FALLBACK.faq);

  // このページにある欄のシートだけ読み込む
  const tabs = [['news', onNews, newsBox], ['cast', renderCast, castBox], ['faq', renderFaq, faqBox]].filter(t => t[2]);
  tabs.forEach(([tab, render]) => {
    loadTab(tab).then(render).catch(err => console.warn('シートを読めなかったので、内蔵データで表示しています', err.message));
  });
}
