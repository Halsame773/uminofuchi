/* ヘッダーを常に画面の上に固定し、ヘッダーの高さだけ本文の開始位置をずらす */
{
  const header = document.querySelector('.hd');
  const setHeaderHeight = () => document.documentElement.style.setProperty('--hd-h', header.offsetHeight + 'px');
  setHeaderHeight();
  new ResizeObserver(setHeaderHeight).observe(header);
}
