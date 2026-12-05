/* 海淵交信室 公式サイト：告知の記事ページ（news.html?id=日付）
   シート「news」の「記事タイトル」「記事本文」「写真1〜3」「説明1〜3」を表示します。
   写真の指定がない、またはファイルが見つからないときは、写真の場所に「なし」と出します。
   「レイアウト」列が「発見」の記事は、友好海淵種発見のお知らせ用の並び（写真の横から本文が流れる）になり、
   「海淵種の名前」「個体番号」から「〇〇の詳しい生態についてはこちら」のリンクを作ります。 */
{
  const {esc, shown, imgSrc, fmtDate} = window.KAIEN;
  const box = document.getElementById('article');
  const id = new URLSearchParams(location.search).get('id');

  // 改行で分けて、1行目が【…】なら見出しとして太字にする
  const caption = text => {
    const lines = String(text ?? '').split(/\r?\n/).map(s => s.trim()).filter(Boolean);
    if (!lines.length) return '';
    const head = /^【.*】$/.test(lines[0]) ? `<b>${esc(lines.shift())}</b>` : '';
    return `<figcaption>${head}${lines.map(esc).join('<br>')}</figcaption>`;
  };
  const none = '<div class="none">なし</div>';

  window.KAIEN.renderArticle = rows => {
    if (!box) return;
    const items = rows.filter(shown);
    // 指定の記事。見つからなければ一番新しい記事（いちばん上の行）
    const n = items.find(r => String(r['日付']).trim() === id) || items[0];
    window.KAIEN.currentNews = n;
    if (!n) { box.innerHTML = '<p class="article-lead">告知はまだありません。</p>'; return; }
    const title = n['記事タイトル'] || [n['タイトル1行目'], n['タイトル2行目']].filter(Boolean).join(' ');
    document.title = `${title}｜海淵交信室`;
    const body = String(n['記事本文'] ?? '').split(/\r?\n/).map(s => s.trim()).filter(Boolean);
    const head = `
      <header class="article-head">
        <p class="article-date"><time>${esc(fmtDate(n['日付']))}</time></p>
        <h1 id="article-title">${esc(title)}</h1>
      </header>`;
    // 「レイアウト」が「発見」の記事：写真1枚を本文に回り込ませ、海淵種の紹介ページへのリンク
    const isFind = String(n['レイアウト'] ?? '').trim() === '発見';
    box.classList.toggle('is-find', isFind);
    if (isFind) {
      const src = imgSrc(n['写真1']);
      // 本文の書き方：空行（改行2回）で段落を分け、改行1回はその位置で行を変える。それ以外は自動で折り返す
      const paras = String(n['記事本文'] ?? '').split(/\r?\n\s*\r?\n/).map(t => t.trim()).filter(Boolean);
      const id = String(n['個体番号'] ?? '').trim();
      const name = String(n['海淵種の名前'] ?? '').trim();
      // 写真は本文の中に回り込ませる（文章が写真の横から下へ続けて流れる）
      box.innerHTML = `${head}
        <div class="find">
          <div class="find-text">
            <figure class="find-photo">${src ? `<img class="photo" src="${esc(src)}" alt="${esc(name)}" width="266" height="198">` : none}</figure>
            ${paras.map(t => `<p>${t.split(/\r?\n/).map(x => esc(x.trim())).join('<br>')}</p>`).join('')}
          </div>
          ${id && /^[\w-]+$/.test(id) ? `<p class="find-link">${esc(name || 'この海淵種')}の詳しい生態については<a href="cast.html?id=${encodeURIComponent(id)}">こちら</a></p>` : ''}
        </div>`;
      window.KAIEN.withFallback(box, img => img.insertAdjacentHTML('afterend', none) || img.remove());
      return;
    }
    const photos = [1, 2, 3].map(i => {
      const src = imgSrc(n['写真' + i]);
      const pic = src ? `<img class="photo" src="${esc(src)}" alt="" width="324" height="182">` : none;
      return `<figure>${pic}${caption(n['説明' + i])}</figure>`;
    }).join('');
    box.innerHTML = `${head}
      ${body.length ? `<p class="article-lead">${body.map(esc).join('<br>')}</p>` : ''}
      <div class="article-photos">${photos}</div>`;
    // 見つからない写真は「なし」に置きかえる（拡張子違いは先に試す）
    window.KAIEN.withFallback(box, img => img.insertAdjacentHTML('afterend', none) || img.remove());
  };
}
