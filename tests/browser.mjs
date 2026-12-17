import assert from 'node:assert/strict';
import { once } from 'node:events';
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, isAbsolute, relative, resolve } from 'node:path';
import { chromium } from 'playwright-core';

const chrome = [
  process.env.BROWSER_EXECUTABLE,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
].find(path => path && existsSync(path));

const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
let server;
let browser;
try {
  let baseUrl = process.env.APP_URL;
  if (!baseUrl) {
    const root = resolve('dist');
    assert.ok(existsSync(resolve(root, 'index.html')), 'Run npm run build:web first.');
    server = createServer(async (request, response) => {
      const pathname = new URL(request.url, 'http://localhost').pathname;
      const route = pathname === '/' ? '/index.html' : pathname === '/today' ? '/today.html' : pathname;
      const file = resolve(root, '.' + route);
      if (relative(root, file).startsWith('..') || isAbsolute(relative(root, file))) {
        response.writeHead(404).end();
        return;
      }
      try {
        const body = await readFile(file);
        response.writeHead(200, { 'Content-Type': types[extname(file)] ?? 'application/octet-stream' }).end(body);
      } catch {
        response.writeHead(404).end();
      }
    }).listen(0, '127.0.0.1');
    await once(server, 'listening');
    baseUrl = 'http://127.0.0.1:' + server.address().port;
  }
  const apiProbe = await fetch(new URL('/api/journal', baseUrl));
  assert.equal(apiProbe.status, 404, 'Use a browser-only preview for this test. It clears the test journal.');
  browser = await chromium.launch({ executablePath: chrome });
  const context = await browser.newContext({
    timezoneId: 'Asia/Kolkata',
    viewport: { width: 390, height: 844 },
    acceptDownloads: true,
  });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(baseUrl);
  const calendarView = page.getByRole('group', { name: 'Calendar view' });
  await calendarView.getByRole('button', { name: 'Week', pressed: true }).waitFor();
  assert.equal(await page.locator('.app-shell').evaluate(element => getComputedStyle(element).display), 'block');
  await page.keyboard.press('Tab');
  assert.equal(await page.locator(':focus').textContent(), 'Skip to content');
  await page.keyboard.press('Enter');
  assert.equal(await page.locator(':focus').getAttribute('id'), 'content');

  const monthButton = calendarView.getByRole('button', { name: 'Month' });
  await monthButton.click();
  const currentMonth = await page.locator('.cal-period').textContent();
  await page.getByRole('button', { name: 'Next month' }).click();
  assert.notEqual(await page.locator('.cal-period').textContent(), currentMonth);
  await page.getByRole('button', { name: 'Previous month' }).click();
  assert.equal(await page.locator('.cal-period').textContent(), currentMonth);
  await page.getByRole('button', { name: 'Today', exact: true }).click();
  await calendarView.getByRole('button', { name: 'Week' }).click();
  await page.getByRole('button', { name: 'Next week' }).click();
  const futureDate = await page.evaluate(() => {
    const date = new Date();
    date.setDate(date.getDate() + 7);
    return [date.getFullYear(), date.getMonth() + 1, date.getDate()].map((part, index) => (
      String(part).padStart(index === 0 ? 4 : 2, '0')
    )).join('-');
  });
  const agenda = page.locator('.cal-agenda');
  await agenda.getByRole('button', { name: /^Add habit for .+, Morning$/ }).click();
  const scheduleDialog = page.getByRole('dialog', { name: 'Add a habit' });
  assert.equal(await scheduleDialog.getByLabel('Start date').inputValue(), futureDate);
  assert.equal(await scheduleDialog.getByLabel('Flexible window').inputValue(), 'Morning');
  await scheduleDialog.getByLabel('Habit name').fill('Morning stretch');
  await scheduleDialog.getByLabel('Full version').fill('Stretch for fifteen minutes');
  await scheduleDialog.getByLabel('Mini version').fill('Stretch for five minutes');
  await scheduleDialog.getByLabel('Micro version').fill('Stretch once');
  await scheduleDialog.getByRole('button', { name: 'Save habit' }).click();
  await scheduleDialog.waitFor({ state: 'hidden' });
  await agenda.getByRole('button', { name: /^Morning stretch,/ }).click();
  await page.getByRole('heading', { name: 'Daily schedule' }).waitFor();
  await page.getByRole('heading', { name: 'Morning stretch' }).waitFor();
  assert.equal(await page.getByRole('button', { name: 'Mark done' }).count(), 0);
  await page.getByRole('link', { name: 'Back to calendar' }).click();

  await page.setViewportSize({ width: 1440, height: 900 });
  const desktopWeek = page.getByRole('region', { name: 'Weekly schedule' });
  await desktopWeek.getByRole('rowheader', { name: 'All-day', exact: true }).waitFor();
  assert.equal(await desktopWeek.getByRole('columnheader').count(), 8);
  assert.equal(await desktopWeek.locator('tbody tr').count(), 24);
  await page.getByRole('button', { name: 'Next week', exact: true }).click();
  await desktopWeek.getByRole('button', { name: /Add habit for .+, 8:00 AM$/ }).first().click();
  const timedDialog = page.getByRole('dialog', { name: 'Add a habit' });
  assert.equal(await timedDialog.getByLabel('Start time (optional)').inputValue(), '08:00');
  await timedDialog.getByLabel('Start time (optional)').fill('08:30');
  await timedDialog.getByLabel('Habit name').fill('Timed journal');
  await timedDialog.getByLabel('Full version').fill('Write one page');
  await timedDialog.getByLabel('Mini version').fill('Write three lines');
  await timedDialog.getByLabel('Micro version').fill('Write one line');
  await timedDialog.getByRole('button', { name: 'Save habit' }).click();
  await timedDialog.waitFor({ state: 'hidden' });
  await desktopWeek.locator('tr[data-hour="8"]').getByRole('button', { name: /^Timed journal, .+, 8:30 AM,/ }).first().waitFor();
  assert.equal(await desktopWeek.locator('.cal-all-day').getByRole('button', { name: /^Timed journal,/ }).count(), 0);
  await calendarView.getByRole('button', { name: 'Month' }).click();
  await page.locator('.cal-month').getByRole('button', { name: /^Timed journal, .+, 8:30 AM,/ }).first().waitFor();
  await calendarView.getByRole('button', { name: 'Week' }).click();
  const picker = page.getByRole('region', { name: 'Jump to date' });
  const oldPeriod = await page.locator('.cal-period').textContent();
  await picker.getByRole('button', { name: 'Next month in date picker' }).click();
  await picker.getByRole('button', { name: /^Jump to / }).nth(17).click();
  assert.notEqual(await page.locator('.cal-period').textContent(), oldPeriod);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole('link', { name: 'Today', exact: true }).click();
  await page.getByRole('heading', { name: 'Start with one habit' }).waitFor();
  await page.getByRole('button', { name: 'Add habit' }).click();
  const dialog = page.getByRole('dialog', { name: 'Add a habit' });
  assert.equal(await page.locator(':focus').getAttribute('id'), 'habit-name');
  await dialog.getByLabel('Habit name').fill('Daily reading');
  await dialog.getByLabel('Full version').fill('Read for 30 minutes');
  await dialog.getByLabel('Mini version').fill('Read for 10 minutes');
  await dialog.getByLabel('Micro version').fill('Read one page');
  await dialog.getByLabel('Flexible window').selectOption('Evening');
  await dialog.getByRole('button', { name: 'Save habit' }).click();
  await dialog.waitFor({ state: 'hidden' });

  await context.setOffline(true);
  await page.getByRole('button', { name: 'Low' }).click();
  await page.getByRole('button', { name: 'Micro', pressed: true }).waitFor();
  await page.getByText('Read one page', { exact: true }).waitFor();
  await page.getByRole('button', { name: 'Mark done' }).click();
  await page.getByText('1 of 1 done', { exact: true }).waitFor();
  await page.getByRole('button', { name: 'Undo' }).click();
  await page.getByText('0 of 1 done', { exact: true }).waitFor();
  await page.getByRole('button', { name: 'Skip today' }).click();
  await page.getByLabel('Reason (optional)').selectOption('No time');
  await page.getByRole('button', { name: 'Log skip' }).click();
  await page.getByText('No time', { exact: true }).waitFor();
  await page.getByRole('button', { name: 'Undo' }).click();
  await page.getByRole('button', { name: 'Mark done' }).click();
  await page.getByText('1 of 1 done', { exact: true }).waitFor();
  await context.setOffline(false);
  await page.reload();
  await page.getByText('1 of 1 done', { exact: true }).waitFor();
  assert.equal(await page.getByText('100%', { exact: true }).count(), 1);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);

  const otherTab = await context.newPage();
  await otherTab.goto(baseUrl + '/?view=progress');
  await otherTab.getByText('Micro · Done', { exact: true }).waitFor();
  assert.equal(await otherTab.getByRole('listitem').count(), 1);

  await page.getByRole('link', { name: 'Settings' }).click();
  await page.getByRole('button', { name: 'Pause habits' }).click();
  await page.getByRole('button', { name: 'Resume habits' }).waitFor();
  await page.getByRole('link', { name: 'Today' }).click();
  await page.getByText('Habits are paused.', { exact: false }).waitFor();
  await page.getByRole('link', { name: 'Resume in Settings' }).click();
  await page.getByRole('button', { name: 'Resume habits' }).click();
  await page.getByRole('button', { name: 'Pause habits' }).waitFor();
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Export data' }).click(),
  ]);
  assert.match(download.suggestedFilename(), /^re-schedule-.*\.json$/);
  await page.getByRole('button', { name: 'Clear schedule data' }).click();
  await page.getByRole('button', { name: 'Clear data', exact: true }).click();
  await page.getByRole('dialog').waitFor({ state: 'hidden' });
  await otherTab.getByText('Your check-ins will appear here.').waitFor();
  await page.goto(new URL('/today', baseUrl).href);
  const button = name => page.getByRole('button', { name, exact: typeof name === 'string' });
  await button(/^Set up Take a walk/).click();
  await button('Choose sizes').click();
  await button('Add habit').click();
  await button(/^Open Take a walk/).click();
  await button(/^Micro,/).click();
  await button('Done +2 pts').click();
  await button('102 points').waitFor();
  await page.reload();
  await button('102 points').waitFor();
  await button('Undo · Take a walk').click();
  await button('100 points').waitFor();
  await button('Calendar').click();
  for (const mode of ['Week', 'Day', 'Agenda', 'Month']) await button(mode).click();
  await button('More').click();
  await button(/^My garden/).click();
  await button('Plant my garden').click();
  await button('My journal').click();
  await page.getByRole('heading', { name: 'Garden journal' }).waitFor();
  assert.deepEqual(errors, []);
  console.log('Browser flow passed: hourly week, all-day row, month, timed and flexible scheduling, keyboard, check-ins, reload, pause, export, clear.');
} finally {
  await browser?.close();
  server?.close();
}
