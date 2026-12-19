// The fixture Track for the _demo Glitch. It is not in src/data/tracks/, so loadTracks(), the home and every real
// page never see it; Page.astro renders it at /_demo/ only in dev and in builds made with PLAYWRIGHT=1.
import type { Track } from '../../lib/tracks';
import { record } from './index';

export const track: Track = {
  slug: '_demo',
  title: 'demo',
  released: '2026-12-19',
  bpm: 120,
  cover: '/covers/044.jpg',
  platforms: {
    spotify: 'https://example.com/demo/spotify',
    youtubeMusic: 'https://example.com/demo/youtube-music',
    appleMusic: 'https://example.com/demo/apple-music',
    deezer: 'https://example.com/demo/deezer',
  },
  glitch: record,
  glitchLive: true,
};
