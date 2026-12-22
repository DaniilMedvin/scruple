/** Движение без прокрутки просит кадры, только пока сцену видно. */
export function isOnScreen(track: HTMLElement): boolean {
  const { top, bottom } = track.getBoundingClientRect();
  return bottom > 0 && top < window.innerHeight;
}
