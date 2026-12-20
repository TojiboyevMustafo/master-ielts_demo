import { render, screen, within, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import App from '../App';
import { api } from '../services/db';
import { validateApplication } from '../utils/validation';

const open = (path) => render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>);
const apps = () => JSON.parse(localStorage.getItem('mi_demo_v1_applications') || '[]');

beforeEach(() => { localStorage.clear(); sessionStorage.clear(); });

describe('validation', () => {
  it('requires exactly 9 digits and a name', () => {
    expect(validateApplication({ fullName: 'Aziza Karimova', digits: '901234567', courseId: 'a', branchId: 'b' })).toEqual({});
    expect(validateApplication({ fullName: 'A', digits: '90123456', courseId: '', branchId: '' })).toHaveProperty('digits');
    expect(validateApplication({ fullName: 'Aziza K', digits: '9012345678', courseId: 'a', branchId: 'b' })).toHaveProperty('digits');
    expect(validateApplication({ fullName: 'Aziza K', digits: '90123456a', courseId: 'a', branchId: 'b' })).toHaveProperty('digits');
  });
});

describe('Mini App', () => {
  it('lists the five courses and marks unconfirmed data', async () => {
    open('/courses');
    expect(await screen.findByText('IELTS Standard')).toBeTruthy();
    expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(5);
    expect(screen.getAllByText('To be confirmed').length).toBeGreaterThan(0);
  });

  it('shows mentors with demo labels and branches with phones', async () => {
    const { unmount } = open('/mentors');
    expect(await screen.findByText('Sherzod Mutalipov')).toBeTruthy();
    expect(screen.getAllByText('Demo content')).toHaveLength(3);
    unmount();
    open('/branches');
    expect(await screen.findByText('+998 90 822 22 28')).toBeTruthy();
    expect(screen.getAllByText(/Map: to be confirmed/i)).toHaveLength(3);
  });

  it('keeps the +998 prefix fixed and accepts digits only', async () => {
    const user = userEvent.setup();
    open('/apply');
    const phone = await screen.findByLabelText(/phone number/i);
    await user.type(phone, 'ab9-0 123x45678999');
    expect(phone.value).toBe('901234567');
    await user.clear(phone);
    await user.paste('+998901234567');
    expect(phone.value).toBe('901234567');
    expect(screen.getByText('+998')).toBeTruthy();
  });

  it('validates, submits once, saves as New, and blocks duplicates', async () => {
    const user = userEvent.setup();
    open('/apply?course=ielts-pro');
    await screen.findByLabelText('Full name');
    await user.click(screen.getByRole('button', { name: /submit application/i }));
    expect(await screen.findByText(/exactly 9 digits/i)).toBeTruthy();
    expect(apps().filter((a) => !a.isDemo || a.fullName === 'Aziza Karimova')).toHaveLength(0);

    await user.type(screen.getByLabelText('Full name'), 'Aziza Karimova');
    await user.type(screen.getByLabelText(/phone number/i), '901234567');
    expect(screen.getByLabelText('Course').value).toBe('ielts-pro'); // preselected from the Details/Apply link
    await user.selectOptions(screen.getByLabelText('Branch'), 'novza');
    await user.click(screen.getByRole('button', { name: /submit application/i }));

    expect(await screen.findByText('Application received')).toBeTruthy();
    const saved = apps().find((a) => a.fullName === 'Aziza Karimova');
    expect(saved).toMatchObject({ phone: '+998901234567', status: 'New', courseId: 'ielts-pro', branchId: 'novza', isDemo: true });
    expect(saved.appId).toMatch(/^MI-\d{6}-[A-Z2-9]{5}$/);

    await user.click(screen.getByRole('button', { name: /new application/i }));
    await user.type(await screen.findByLabelText('Full name'), 'Aziza Karimova');
    await user.type(screen.getByLabelText(/phone number/i), '901234567');
    await user.selectOptions(screen.getByLabelText('Course'), 'ielts-pro');
    await user.selectOptions(screen.getByLabelText('Branch'), 'novza');
    await user.click(screen.getByRole('button', { name: /submit application/i }));
    expect(await screen.findByText('You already applied')).toBeTruthy();
    expect(apps().filter((a) => a.fullName === 'Aziza Karimova')).toHaveLength(1);
  });

  it('shows an error (not success) when saving fails', async () => {
    const user = userEvent.setup();
    const orig = api.submitApplication;
    api.submitApplication = async () => { throw new Error('The server is not reachable.'); };
    try {
      open('/apply');
      await user.type(await screen.findByLabelText('Full name'), 'Test User');
      await user.type(screen.getByLabelText(/phone number/i), '901234567');
      await user.selectOptions(screen.getByLabelText('Course'), 'cefr-c1');
      await user.selectOptions(screen.getByLabelText('Branch'), 'beruniy');
      await user.click(screen.getByRole('button', { name: /submit application/i }));
      expect(await screen.findByText('The server is not reachable.')).toBeTruthy();
      expect(screen.queryByText('Application received')).toBeNull();
    } finally { api.submitApplication = orig; }
  });
});

describe('Admin panel', () => {
  async function login(user) {
    await user.type(await screen.findByLabelText('Email'), 'demo@masterielts.local');
    await user.type(screen.getByLabelText('Password'), 'demo1234');
    await user.click(screen.getByRole('button', { name: /sign in/i }));
  }

  it('redirects anonymous users and rejects bad credentials', async () => {
    const user = userEvent.setup();
    open('/admin/applications');
    expect(await screen.findByText('Staff sign in')).toBeTruthy();
    await user.type(screen.getByLabelText('Email'), 'x@y.z');
    await user.type(screen.getByLabelText('Password'), 'wrong');
    await user.click(screen.getByRole('button', { name: /sign in/i }));
    expect(await screen.findByText('Invalid demo credentials.')).toBeTruthy();
  });

  it('dashboard counts, search/filter, status change', async () => {
    const user = userEvent.setup();
    open('/admin');
    await login(user);
    expect(await screen.findByText('Total applications')).toBeTruthy();
    expect(screen.getByText('6')).toBeTruthy();

    await user.click(screen.getByRole('link', { name: 'Applications' }));
    expect(await screen.findByText('Demo Student A')).toBeTruthy();
    await user.type(screen.getByLabelText(/search/i), 'Student B');
    await waitFor(() => expect(screen.queryByText('Demo Student A')).toBeNull());
    await user.clear(screen.getByLabelText(/search/i));
    await user.selectOptions(screen.getByLabelText('Filter by status'), 'Rejected');
    await waitFor(() => expect(screen.queryByText('Demo Student A')).toBeNull());
    expect(screen.getByText('Demo Student E')).toBeTruthy();
    await user.selectOptions(screen.getByLabelText('Filter by status'), '');

    await user.click(await screen.findByText('Demo Student A'));
    const dlg = await screen.findByRole('dialog');
    await user.click(within(dlg).getByRole('button', { name: 'Contacted' }));
    await waitFor(() => expect(apps().find((a) => a.id === 'demo-app-1').status).toBe('Contacted'));
  });

  it('creates, hides and deletes a course; hidden course disappears from the public list', async () => {
    const user = userEvent.setup();
    open('/admin');
    await login(user);
    await user.click(await screen.findByRole('link', { name: 'Courses' }));
    await user.click(await screen.findByRole('button', { name: /add course/i }));
    const dlg = await screen.findByRole('dialog');
    await user.click(within(dlg).getByRole('button', { name: 'Save' }));
    expect(await within(dlg).findAllByText('This field is required.')).toHaveLength(2);
    await user.type(within(dlg).getByLabelText(/course name/i), 'Speaking Club');
    await user.type(within(dlg).getByLabelText(/description/i), 'Weekly speaking practice.');
    await user.click(within(dlg).getByRole('button', { name: 'Save' }));
    expect(await screen.findByText('Speaking Club')).toBeTruthy();
    expect((await api.list('courses', { publicOnly: true })).some((c) => c.name === 'Speaking Club')).toBe(true);

    await user.click(screen.getByRole('button', { name: 'Hide Speaking Club' }));
    await waitFor(async () => expect((await api.list('courses', { publicOnly: true })).some((c) => c.name === 'Speaking Club')).toBe(false));

    await user.click(screen.getByRole('button', { name: 'Delete Speaking Club' }));
    await user.click(within(await screen.findByRole('dialog')).getByRole('button', { name: 'Delete' }));
    await waitFor(() => expect(screen.queryByText('Speaking Club')).toBeNull());
  });
});
