/** Видно ли сцену; `margin` — запас сверху и снизу в долях высоты окна. */
export function isOnScreen(track: HTMLElement, margin = 0): boolean {
  const { top, bottom } = track.getBoundingClientRect();
  const reserve = window.innerHeight * margin;
  return bottom > -reserve && top < window.innerHeight + reserve;
}
