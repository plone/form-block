import type { Page } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { contactFields, createVoltoForm, formBlock, manyFields } from './forms';
import { login } from './login';
import { countEmails, getLastEmail } from './mailbox';
import { expect, test } from './test';

const open = (page: Page, path: string) =>
  page.goto(path, { waitUntil: 'networkidle' });
const send = (page: Page) => page.getByRole('button', { name: 'Send' }).click();
const thanks = (page: Page) => page.locator('.block.schemaForm .submitted');
const field = (page: Page, name: string) =>
  page.locator(`.block.schemaForm [name="${name}"]`);

test.describe('A visitor', () => {
  test('fills in a form, and the editor reads and exports the answers', async ({
    page,
  }) => {
    await createVoltoForm(page, formBlock(manyFields, {}, ['name', 'agree']));
    await open(page, '/form-page');
    await field(page, 'name').fill('Ada <b>Lovelace</b>');
    await field(page, 'email').fill('ada@example.com');
    await field(page, 'message').fill('Two\nlines');
    await page.getByText('Online', { exact: true }).click();
    await page.getByText('Aurora', { exact: true }).click();
    await page.getByText('I agree').click();
    await send(page);
    await expect(thanks(page)).toContainText('Thank you!');
    await expect(thanks(page)).toContainText('Ada <b>Lovelace</b>');
    await expect(thanks(page)).toContainText('Aurora');

    await login(page);
    await open(page, '/form-page/edit');
    // Volto scrolls to a block that it selects, which moves the button.
    await page.getByRole('heading', { name: 'Contact us' }).click();
    await page.getByRole('button', { name: 'Show Data' }).click();
    await expect(page.getByText('1 Item stored')).toBeVisible();
    const table = page.locator('.dt-wrapper');
    await expect(table).toContainText('ada@example.com');
    await expect(table).toContainText('website');

    const downloading = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Export data' }).click();
    const csv = await readFile(await (await downloading).path(), 'utf8');
    expect(csv).toContain('"Name","Email","Message"');
    expect(csv).toContain('ada@example.com');

    await page.getByRole('button', { name: 'Clear data' }).click();
    await page.getByRole('button', { name: 'OK' }).click();
    await expect(page.getByText('0 Items stored')).toBeVisible();
  });

  test('sends emails to the site and to themselves', async ({
    page,
    request,
  }) => {
    await createVoltoForm(
      page,
      formBlock(contactFields, {
        send: true,
        recipients: 'team@example.com',
        subject: 'A new message',
        send_confirmation: true,
        confirmation_recipients: '${email}',
      }),
    );
    await open(page, '/form-page');
    await field(page, 'name').fill('Ada');
    await field(page, 'email').fill('ada@example.com');
    await send(page);
    await expect(thanks(page)).toBeVisible();
    expect(await countEmails(request)).toBe(2);
    expect(await getLastEmail(request)).toContain('Subject: A new message');
  });

  test('answers the question of the captcha', async ({ page }) => {
    await createVoltoForm(
      page,
      formBlock(contactFields, { captcha: 'norobots-captcha' }),
    );
    await open(page, '/form-page');
    await field(page, 'name').fill('Ada');
    const question = await page.getByText(/What is \d+/).innerText();
    const [, a, operator, b] = /(\d+) (.) (\d+)/.exec(question)!;
    const answer = page.getByLabel(/What is \d+/);
    await answer.fill('wrong');
    await send(page);
    await expect(page.getByText(/could not be sent/).first()).toBeVisible();

    await answer.fill(
      String(
        { '+': Number(a) + Number(b), '-': Number(a) - Number(b) }[operator],
      ),
    );
    await send(page);
    await expect(thanks(page)).toBeVisible();
  });

  test('is not a bot: the honeypot refuses one', async ({ page }) => {
    await createVoltoForm(
      page,
      formBlock(contactFields, { captcha: 'honeypot' }),
    );
    await open(page, '/form-page');
    await field(page, 'name').fill('Bot');
    // The trap is not on the page for people: a bot sets its value.
    await page.locator('.honey-wrapper input').evaluate((input) => {
      Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        'value',
      )?.set?.call(input, 'spam');
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await send(page);
    await expect(page.getByText(/could not be sent/).first()).toBeVisible();
    await expect(thanks(page)).toBeHidden();
  });

  test('submits a form that an untouched honeypot protects', async ({
    page,
  }) => {
    await createVoltoForm(
      page,
      formBlock(contactFields, { captcha: 'honeypot' }),
    );
    await open(page, '/form-page');
    await field(page, 'name').fill('Ada');
    await send(page);
    await expect(thanks(page)).toBeVisible();
  });
});

test.describe('An editor', () => {
  test('adds a field and saves the form', async ({ page }) => {
    await createVoltoForm(page, formBlock(contactFields));
    await login(page);
    await open(page, '/form-page/edit');
    await page.getByText('Add field').click();
    const dialog = page.getByRole('dialog');
    await dialog.locator('#field-title').fill('City');
    await dialog.getByRole('button', { name: 'Save' }).click();
    await expect(
      page.locator('.block.schemaForm[role="presentation"]'),
    ).toContainText('City');

    await page.locator('#toolbar-save').click();
    await page.waitForURL(/\/form-page$/);
    await field(page, 'city').fill('Curitiba');
    await send(page);
    await expect(thanks(page)).toContainText('Curitiba');
  });

  test('sees the settings that another setting turns on', async ({ page }) => {
    await createVoltoForm(page, formBlock(contactFields));
    await login(page);
    await open(page, '/form-page/edit');
    await page.getByRole('heading', { name: 'Contact us' }).click();
    const sidebar = page.locator('#sidebar-properties');
    await expect(sidebar.locator('#field-recipients')).toHaveCount(0);
    await sidebar.getByText('Send email to admin').click();
    await expect(sidebar.locator('#field-recipients')).toBeVisible();
  });
});
