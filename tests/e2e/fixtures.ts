// Playwright's test with YouTube's player answered locally: Track pages embed it, and no test may depend on
// YouTube's speed or on what it draws. Every spec imports test and expect from here.
import { test as base } from '@playwright/test';

export const test = base.extend({
  context: async ({ context }, use) => {
    await context.route(/^https:\/\/www\.youtube(-nocookie)?\.com\/embed\//, (route) => route.fulfill({ contentType: 'text/html', body: 'player' }));
    await use(context);
  },
});
export { expect, type Page } from '@playwright/test';
