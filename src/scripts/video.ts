// The music video's player is open on the page from the start. The line above it is a plain link to the video on
// YouTube; a click on it is announced as cv:video, which count.ts counts.
document.addEventListener('click', (event) => {
  if ((event.target as Element | null)?.closest('a[data-video-open]')) document.dispatchEvent(new CustomEvent('cv:video'));
});
