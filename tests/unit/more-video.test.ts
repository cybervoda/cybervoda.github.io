import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { expect, test } from 'vitest';
import PlatformList from '../../src/components/PlatformList.astro';
import VideoLink from '../../src/components/VideoLink.astro';
import { splitPlatforms } from '../../src/lib/platforms';

const container = await AstroContainer.create();

test('three or fewer platforms render no more', async () => {
  const props = splitPlatforms({ spotify: 'https://s.example', youtubeMusic: 'https://y.example', deezer: 'https://d.example' });
  expect(props.more).toEqual([]);
  const html = await container.renderToString(PlatformList, { props });
  expect(html).toContain('data-platform="deezer"');
  expect(html).not.toContain('data-more');
});

test('more than three platforms render more', async () => {
  const props = splitPlatforms({ spotify: 'https://s.example', youtubeMusic: 'https://y.example', deezer: 'https://d.example', tidal: 'https://t.example' });
  const html = await container.renderToString(PlatformList, { props });
  expect(html).toContain('data-more');
});

test('a public video renders the watch link to YouTube', async () => {
  const html = await container.renderToString(VideoLink, { props: { video: { youtubeId: 'abc123XYZ_-', public: true } } });
  expect(html).toContain('data-video-open');
  expect(html).toContain('href="https://www.youtube.com/watch?v=abc123XYZ_-"');
  expect(html).toContain('data-video-frame');
  expect(html).toContain('watch the video');
});

test('a video that is not public, or no video, renders nothing', async () => {
  const hidden = await container.renderToString(VideoLink, { props: { video: { youtubeId: 'abc123XYZ_-', public: false } } });
  expect(hidden).not.toContain('data-video');
  const none = await container.renderToString(VideoLink, { props: {} });
  expect(none).not.toContain('data-video');
});
