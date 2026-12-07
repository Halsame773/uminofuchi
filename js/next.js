/* トップの「次回の開室」：毎月第4木曜日 22:00〜23:00（日本時間）。初回は2027年2月
   今日以降でいちばん近い開室日を出す（当日の回が終わるまでは、その日を出す） */
(() => {
  const dateEl = document.getElementById('next-date');
  if (!dateEl) return;
  const FIRST = {y: 2027, m: 2};             // 初回の年月
  const JST = 9 * 60 * 60 * 1000;
  // 日本時間の y年m月 の第4木曜日 h時 を、時刻（ミリ秒）で返す
  const fourthThu = (y, m, h) => {
    const first = new Date(Date.UTC(y, m - 1, 1)).getUTCDay();   // 1日の曜日
    const day = 1 + ((4 - first + 7) % 7) + 21;
    return Date.UTC(y, m - 1, day, h) - JST;
  };
  const now = Date.now();
  const jstNow = new Date(now + JST);
  let y = jstNow.getUTCFullYear(), m = jstNow.getUTCMonth() + 1;
  if (y < FIRST.y || (y === FIRST.y && m < FIRST.m)) { y = FIRST.y; m = FIRST.m; }
  // 今月の回が終わっていたら来月へ
  if (fourthThu(y, m, 23) <= now) { m++; if (m > 12) { m = 1; y++; } }
  const start = fourthThu(y, m, 22);
  const d = new Date(start + JST);
  const W = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
  dateEl.innerHTML = `${d.getUTCFullYear()}.${String(d.getUTCMonth() + 1).padStart(2, '0')}.${String(d.getUTCDate()).padStart(2, '0')}<small>${W[d.getUTCDay()]}</small>`;
})();
