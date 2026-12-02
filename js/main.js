/* 海淵交信室 公式サイト：トップページ・告知ページの表示 */
{
  const {FALLBACK, esc, shown, imgSrc, withFallback, safeLink, loadTab} = window.KAIEN;

  // 海淵種カードに並べる項目（シートの列名）
  const CAST_STATS = ['友好度', '発見海域', '意思疎通', '危険度', '観測状況', '個体番号'];

  /* ---------- 背景動画：動きを減らす設定の人には止めて、静止画を見せる ---------- */
  const heroVideo = document.querySelector('.hero-video');
  if (heroVideo && matchMedia('(prefers-reduced-motion: reduce)').matches) heroVideo.pause();

  /* ---------- 告知 ---------- */
  const newsBox = document.getElementById('news-cards');
  const dotsBox = document.getElementById('news-dots');
  function renderNews(rows) {
    if (!newsBox) return;
    const items = rows.filter(shown);
    newsBox.innerHTML = items.map(n => {
      // 「logo」または画像の指定なし → 海淵交信室のロゴ画像
      const file = String(n['画像']).trim() === 'logo' || !imgSrc(n['画像']) ? 'images/news-logo.jpg' : imgSrc(n['画像']);
      const pic = `<img class="photo" src="${esc(file)}" alt="">`;
      const link = safeLink(n['リンク']);
      const tag = link ? `a href="${esc(link)}"` : 'article';
      return `<${tag} class="nc">
        <div class="pic">${pic}</div>
        <time>${esc(n['日付'])}</time>
        <h3>${esc(n['タイトル1行目'])}${n['タイトル2行目'] ? '<br>' + esc(n['タイトル2行目']) : ''}</h3>
      </${link ? 'a' : 'article'}>`;
    }).join('');
    // 画像が見つからないときは、海淵交信室のロゴ画像に切り替える
    withFallback(newsBox, img => { img.src = 'images/news-logo.jpg'; });
    dotsBox.innerHTML = items.map((n, i) =>
      `<button type="button" aria-label="${i + 1}件目の告知" aria-current="false"></button>`).join('');
    [...dotsBox.children].forEach((b, i) => b.addEventListener('click', () => showNews(i)));
    markNews();
  }
  function showNews(i) {
    const cards = [...newsBox.children];
    if (!cards.length) return;
    i = Math.max(0, Math.min(cards.length - 1, i));
    newsBox.scrollTo({left: cards[i].offsetLeft - (newsBox.clientWidth - cards[i].offsetWidth) / 2, behavior: 'smooth'});
  }
  function markNews() {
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
  renderNews(FALLBACK.news);
  renderCast(FALLBACK.cast);
  renderFaq(FALLBACK.faq);

  // このページにある欄のシートだけ読み込む
  const tabs = [['news', renderNews, newsBox], ['cast', renderCast, castBox], ['faq', renderFaq, faqBox]].filter(t => t[2]);
  tabs.forEach(([tab, render]) => {
    loadTab(tab).then(render).catch(err => console.warn('シートを読めなかったので、内蔵データで表示しています', err.message));
  });
}
