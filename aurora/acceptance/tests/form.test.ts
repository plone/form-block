import type { Page } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { expectNoAccessibilityViolations } from './accessibility';
import { createContent } from './content';
import { contactFields, createVoltoForm, formBlock, manyFields } from './forms';
import { login } from './login';
import { countEmails, getLastEmail } from './mailbox';
import { expect, test } from './test';

/** A published page with a form, as Plone Aurora stores it. */
const createForm = (page: Page, block: Record<string, unknown>) =>
  createContent(page, {
    contentType: 'Document',
    contentId: 'form-page',
    contentTitle: 'A page with a form',
    transition: 'publish',
    bodyModifier: (body) => ({
      ...body,
      blocks: {
        main: {
          '@type': 'plate',
          value: [
            { type: 'title', children: [{ text: 'A page with a form' }] },
            {
              ...block,
              type: 'ploneBlock',
              id: 'the-form',
              children: [{ text: '' }],
            },
          ],
        },
      },
      blocks_layout: { items: ['main'] },
    }),
  });

const open = (page: Page, path: string) =>
  page.goto(path, { waitUntil: 'networkidle' });
const send = (page: Page) => page.getByRole('button', { name: 'Send' }).click();
const thanks = (page: Page) =>
  page.getByRole('status').filter({ hasText: 'Thank you!' });

const fillMany = async (page: Page) => {
  await page.getByLabel('Name').fill('Ada <b>Lovelace</b>');
  await page.getByLabel('Email').fill('ada@example.com');
  await page.getByLabel('Message').fill('Two\nlines');
  await page.getByText('Online', { exact: true }).click();
  await page.getByText('Aurora', { exact: true }).click();
  await page.getByRole('textbox', { name: 'People' }).fill('3');
  await page.getByText('I agree').click();
};

test.describe('A visitor', () => {
  test('fills in a form, and the editor reads and exports the answers', async ({
    page,
  }) => {
    await createForm(page, formBlock(manyFields, {}, ['name', 'agree']));
    await open(page, '/form-page');

    await send(page);
    await expect(page.getByText('Fill in this field.')).toBeVisible();
    await expect(page.getByLabel('Name')).toBeFocused();

    await fillMany(page);
    await send(page);
    await expect(thanks(page)).toContainText('Ada <b>Lovelace</b>');
    await expect(thanks(page)).toContainText('Aurora');

    await login(page);
    await open(page, '/@@edit/form-page');
    await page.getByText('Stored answers').click();
    await expect(page.getByText('1 answer')).toBeVisible();
    const row = page.getByRole('row').filter({ hasText: 'Ada' });
    await expect(row).toContainText('ada@example.com');
    await expect(row).toContainText('website');

    const downloading = page.waitForEvent('download');
    await page.getByRole('link', { name: 'Export data' }).click();
    const download = await downloading;
    expect(download.suggestedFilename()).toBe('export-form-page.csv');
    const csv = await readFile(await download.path(), 'utf8');
    expect(csv).toContain('"Name","Email","Message"');
    expect(csv).toContain('ada@example.com');

    await page.getByRole('button', { name: 'Clear data' }).click();
    await page
      .getByRole('dialog')
      .getByRole('button', { name: 'Clear data' })
      .click();
    await expect(page.getByText('0 answers')).toBeVisible();
  });

  test('sends emails to the site and to themselves', async ({
    page,
    request,
  }) => {
    await createForm(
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
    await page.getByLabel('Name').fill('Ada');
    await page.getByLabel('Email').fill('ada@example.com');
    await send(page);
    await expect(thanks(page)).toBeVisible();
    expect(await countEmails(request)).toBe(2);
    expect(await getLastEmail(request)).toContain('Subject: A new message');
  });

  test('fills in a form that Volto saved', async ({ page }) => {
    await createVoltoForm(page, formBlock(contactFields));
    await open(page, '/form-page');
    await page.getByLabel('Name').fill('Ada');
    await send(page);
    await expect(thanks(page)).toBeVisible();

    await login(page);
    await open(page, '/@@edit/form-page');
    await page.getByText('Stored answers').click();
    await expect(page.getByText('1 answer')).toBeVisible();
  });

  test('answers the question of the captcha', async ({ page }) => {
    await createForm(
      page,
      formBlock(contactFields, { captcha: 'norobots-captcha' }),
    );
    await open(page, '/form-page');
    await page.getByLabel('Name').fill('Ada');
    const question = page.getByLabel(/^What is /);
    const [, a, operator, b] = /(\d+) (.) (\d+)/.exec(
      (await page.getByText(/^What is /).innerText()).trim(),
    )!;
    await question.fill('wrong');
    await send(page);
    await expect(page.getByRole('alert')).toBeVisible();
    await expect(thanks(page)).toBeHidden();

    await question.fill(
      String(
        { '+': Number(a) + Number(b), '-': Number(a) - Number(b) }[operator],
      ),
    );
    await send(page);
    await expect(thanks(page)).toBeVisible();
  });

  test('is not a bot: the honeypot refuses one', async ({ page }) => {
    await createForm(page, formBlock(contactFields, { captcha: 'honeypot' }));
    await open(page, '/form-page');
    await page
      .locator('.block-schemaForm__honeypot input')
      .fill('spam', { force: true });
    await send(page);
    await expect(page.getByRole('alert')).toBeVisible();

    await page.reload({ waitUntil: 'networkidle' });
    await page.getByLabel('Name').fill('Ada');
    await send(page);
    await expect(thanks(page)).toBeVisible();
  });
});

test.describe('An editor', () => {
  test('builds a form on a new page', async ({ page }) => {
    await login(page);
    await open(page, '/@@add?type=Document');
    await page.getByRole('heading', { level: 1 }).click();
    await page.keyboard.type('Contact');
    await page.keyboard.press('Enter');
    await page.keyboard.type('/form');
    await page.getByRole('option', { name: 'Form', exact: true }).click();

    await expect(page.getByText('This form has no fields yet.')).toBeVisible();
    for (const [type, title] of [
      ['Text', 'Your name'],
      ['Email', 'Your email'],
    ]) {
      await page
        .getByRole('button', { name: 'Add a field', exact: true })
        .click();
      await page.getByRole('menuitem', { name: type, exact: true }).click();
      const dialog = page.getByRole('dialog', { name: `Add ${type}` });
      await dialog.getByLabel('Title').fill(title);
      await dialog.getByRole('checkbox', { name: 'Required' }).click({
        force: true,
      });
      await dialog.getByRole('button', { name: 'Add', exact: true }).click();
      await expect(page.getByRole('row', { name: title })).toBeVisible();
    }

    // A setting that shows others: the sidebar has the settings of the form.
    const sidebar = page.locator('#sidebar');
    await sidebar.getByRole('button', { name: 'Mailing' }).click();
    await expect(sidebar.getByLabel('Admin email')).toBeHidden();
    await sidebar.getByText('Send email to admin').click();
    await expect(sidebar.getByLabel('Admin email')).toBeVisible();
    await sidebar.getByLabel('Admin email').fill('team@example.com');

    await page.getByRole('button', { name: 'Save' }).click();
    // The published page has no form builder.
    await expect(page.getByRole('grid')).toBeHidden();
    await page.getByRole('textbox', { name: 'Your name' }).fill('Ada');
    await page
      .getByRole('textbox', { name: 'Your email' })
      .fill('ada@example.com');
    await page.getByRole('button', { name: 'Submit' }).click();
    await expect(page.getByRole('status')).toContainText('Ada');
  });

  test('moves a field with the mouse', async ({ page }) => {
    await createForm(page, formBlock(contactFields));
    await login(page);
    await open(page, '/@@edit/form-page');
    const rows = page.getByRole('grid').getByRole('row');
    await expect(rows.first()).toContainText('Name');
    const from = (await rows.nth(1).boundingBox())!;
    const to = (await rows.first().boundingBox())!;
    await page.mouse.move(from.x + 20, from.y + 20);
    await page.mouse.down();
    await page.mouse.move(from.x + 40, from.y - 10, { steps: 4 });
    await page.mouse.move(to.x + 200, to.y + 5, { steps: 8 });
    await page.mouse.up();
    await expect(rows.first()).toContainText('Email');
  });
});

test.describe('Accessibility', () => {
  test('the published form and the form builder have no violations', async ({
    page,
  }) => {
    await createForm(
      page,
      formBlock(manyFields, { captcha: 'honeypot' }, ['name']),
    );
    await open(page, '/form-page');
    await send(page);
    await expect(page.getByRole('alert')).toBeVisible();
    await expectNoAccessibilityViolations(page, {
      include: ['.block-schemaForm'],
    });

    await login(page);
    await open(page, '/@@edit/form-page');
    await expect(page.getByRole('grid')).toBeVisible();
    await expectNoAccessibilityViolations(page, {
      include: ['.block-schemaForm'],
    });
  });
});
