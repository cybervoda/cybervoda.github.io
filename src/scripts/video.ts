// The music video: a tap on the watch link opens the YouTube player in a 16:9 frame directly below it.
// The link stays where it is, so nothing above the frame moves. Without JavaScript, or with a modifier key,
// the link simply opens the video on YouTube.
document.addEventListener('click', (event) => {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const link = (event.target as Element | null)?.closest<HTMLAnchorElement>('a[data-video-open]');
  const video = link?.closest<HTMLElement>('[data-video]');
  const frame = video?.querySelector<HTMLElement>('[data-video-frame]');
  const id = video?.dataset.youtubeId;
  if (!link || !frame || !id) return;
  event.preventDefault();
  if (!frame.hidden) return;
  const player = document.createElement('iframe');
  player.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1`;
  player.title = link.textContent?.trim() ?? '';
  player.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
  player.allowFullscreen = true;
  frame.append(player);
  frame.hidden = false;
  player.focus({ preventScroll: true });
  document.dispatchEvent(new CustomEvent('cv:video'));
});
