import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { createRoutesStub } from 'react-router';
import type { FormBlockData } from '@plone/form-block';
import { everyField, shortForm } from '../../testing/form';
import { PublishedForm } from './PublishedForm';

const location = { blockId: 'form', path: '/contact' };

const renderForm = (data: FormBlockData, url = '/contact') => {
  const Stub = createRoutesStub([
    {
      path: '/contact',
      Component: () => <PublishedForm data={data} location={location} />,
    },
    { path: '/thanks', Component: () => <p>The other page</p> },
  ]);
  return render(<Stub initialEntries={[url]} />);
};

const type = (label: string, value: string) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
const press = (name: string) =>
  fireEvent.click(screen.getByRole('button', { name }));

const fetchMock = vi.fn();
const sent = () => JSON.parse(fetchMock.mock.calls[0][1].body);

beforeEach(() => {
  localStorage.clear();
  fetchMock.mockReset();
  fetchMock.mockImplementation(async () => Response.json({}));
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('PublishedForm', () => {
  it('shows a field of each type', () => {
    renderForm(everyField);
    expect(screen.getByLabelText('Name')).toBeRequired();
    expect(screen.getByLabelText('Email')).toHaveAttribute('type', 'email');
    expect(screen.getByRole('radio', { name: 'In person' })).toBeChecked();
    expect(screen.getByRole('checkbox', { name: 'Aurora' })).not.toBeChecked();
    expect(screen.getByRole('combobox', { name: /Sessions/ })).toBeVisible();
    expect(
      screen.getByRole('textbox', { name: 'Number of people' }),
    ).toHaveValue('1');
    expect(screen.getByRole('group', { name: 'Your visit' })).toBeVisible();
    expect(screen.getByText('8:30')).toBeVisible();
    expect(screen.queryByText('Source')).toBeNull();
  });

  it('submits the answers with the defaults, and thanks the visitor', async () => {
    renderForm(everyField, '/contact?name=Grace&source=mail');
    fireEvent.click(screen.getByRole('checkbox', { name: /code of conduct/ }));
    fireEvent.click(screen.getByRole('checkbox', { name: 'Aurora' }));
    press('Join');
    const status = await screen.findByRole('status');
    expect(fetchMock.mock.calls[0][0]).toBe('/@form-block-submit/contact');
    expect(sent()).toEqual({
      block_id: 'form',
      data: {
        name: 'Grace',
        ticket: 'In person',
        topics: ['Aurora'],
        agree: true,
        people: 1,
        arrival: '2026-05-04',
        source: 'mail',
      },
    });
    expect(status).toHaveTextContent('You are in.');
    expect(status).toHaveTextContent('See you there, Grace!');
    expect(status).not.toHaveTextContent('mail');
    await waitFor(() => expect(status).toHaveFocus());
  });

  it('says what is wrong, and goes to the first field to correct', async () => {
    renderForm(shortForm);
    press('Submit');
    expect(await screen.findByText('Fill in this field.')).toBeVisible();
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Some answers need attention.',
    );
    await waitFor(() => expect(screen.getByLabelText('Name')).toHaveFocus());
    expect(fetchMock).not.toHaveBeenCalled();

    type('Name', 'Ada');
    expect(screen.queryByText('Fill in this field.')).toBeNull();
  });

  it('keeps the answers when the backend refuses them', async () => {
    fetchMock.mockImplementation(async () =>
      Response.json({ message: 'Try later' }, { status: 400 }),
    );
    renderForm(shortForm);
    type('Name', 'Ada');
    press('Submit');
    expect(await screen.findByRole('alert')).toHaveTextContent('Try later');
    expect(screen.getByLabelText('Name')).toHaveValue('Ada');
    expect(JSON.parse(localStorage.getItem('formBlocks')!).form).toEqual({
      name: 'Ada',
    });
  });

  it('says so when the backend does not answer', async () => {
    fetchMock.mockRejectedValue(new TypeError('Failed to fetch'));
    renderForm(shortForm);
    type('Name', 'Ada');
    press('Submit');
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Your form could not be sent.',
    );
  });

  it('restores the draft, and forgets it after a submission', async () => {
    localStorage.setItem(
      'formBlocks',
      JSON.stringify({ form: { name: 'Draft' }, other: { name: 'Other' } }),
    );
    renderForm(shortForm);
    await waitFor(() =>
      expect(screen.getByLabelText('Name')).toHaveValue('Draft'),
    );
    press('Submit');
    await screen.findByRole('status');
    expect(JSON.parse(localStorage.getItem('formBlocks')!)).toEqual({
      other: { name: 'Other' },
    });
  });

  it('starts over', () => {
    renderForm(everyField);
    type('Name', 'Ada');
    press('Start over');
    expect(screen.getByLabelText('Name')).toHaveValue('');
    expect(
      screen.getByRole('textbox', { name: 'Number of people' }),
    ).toHaveValue('1');
  });

  it('goes to another page of the site', async () => {
    renderForm({ ...shortForm, forward_user_to: [{ '@id': '/thanks' }] });
    type('Name', 'Ada');
    press('Submit');
    expect(await screen.findByText('The other page')).toBeVisible();
  });

  it('asks a question, and asks it again after a wrong answer', async () => {
    fetchMock.mockImplementation(async () =>
      Response.json({ message: 'Wrong code' }, { status: 400 }),
    );
    renderForm({
      ...shortForm,
      captcha: 'norobots-captcha',
      captcha_props: { provider: 'norobots-captcha', title: 'What is 1 + 1?' },
    });
    type('Name', 'Ada');
    press('Submit');
    await screen.findByText('Fill in this field.');
    expect(fetchMock).not.toHaveBeenCalled();

    type('What is 1 + 1?', '3');
    press('Submit');
    expect(await screen.findByText('Wrong code')).toBeVisible();
    expect(sent().data.captchaWidget).toBe('3');
    expect(screen.getByLabelText('What is 1 + 1?')).toHaveValue('');
  });

  it('hides the honeypot from people, and sends what a bot types', async () => {
    const { container } = renderForm({
      ...shortForm,
      captcha: 'honeypot',
      captcha_props: { provider: 'protected_1' },
    });
    const trap = container.querySelector<HTMLInputElement>(
      'input[name="protected_1"]',
    )!;
    expect(trap.closest('[aria-hidden="true"]')).not.toBeNull();
    type('Name', 'Bot');
    fireEvent.change(trap, { target: { value: 'spam' } });
    press('Submit');
    await waitFor(() => expect(fetchMock).toHaveBeenCalled());
    expect(sent().data.protected_1).toBe('spam');
  });
});
