// "more": the head script in Sea.astro marks <html> before first paint, so CSS already hides the remaining names
// (their space stays reserved) and shows the button. A tap reveals them in place, hides the button for good,
// hands focus to the first revealed name and fires cv:more. The head script opens it too if this file fails to load.
for (const area of document.querySelectorAll<HTMLElement>('[data-more-area]')) {
  const button = area.querySelector<HTMLButtonElement>('button[data-more]');
  const list = area.querySelector<HTMLElement>('[data-platforms-more]');
  if (!button || !list) continue;
  button.addEventListener(
    'click',
    () => {
      area.classList.add('open');
      button.setAttribute('aria-expanded', 'true');
      button.hidden = true;
      list.querySelector<HTMLAnchorElement>('a')?.focus({ preventScroll: true });
      document.dispatchEvent(new CustomEvent('cv:more'));
    },
    { once: true },
  );
}
