// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';
import { ThemeMenu } from '@/components/theme-menu';
import { chooseTheme, THEME_SCRIPT } from '@/lib/theme';

const device = { matches: false, change: () => {} };
const theme = () => document.documentElement.dataset.theme;
const barColor = () =>
  document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')?.content;

function setDevice(dark: boolean) {
  device.matches = dark;
  device.change();
}

beforeAll(() => {
  vi.stubGlobal('matchMedia', () => ({
    get matches() {
      return device.matches;
    },
    addEventListener: (_: string, notify: () => void) => {
      device.change = notify;
    },
  }));
  // O mesmo código que vai no <head>.
  window.eval(THEME_SCRIPT);
});

beforeEach(() => {
  setDevice(false);
  chooseTheme('system');
});
afterEach(cleanup);

describe('tema do site', () => {
  it('em Sistema, acompanha o aparelho', () => {
    expect(theme()).toBe('light');
    setDevice(true);
    expect(theme()).toBe('dark');
    expect(localStorage.getItem('theme')).toBeNull();
    expect(barColor()).toBeUndefined();
  });

  it('Escuro e Claro ficam guardados e valem mais que o aparelho', () => {
    chooseTheme('dark');
    expect(theme()).toBe('dark');
    expect(barColor()).toBe('#161615');
    expect(localStorage.getItem('theme')).toBe('dark');

    chooseTheme('light');
    setDevice(true);
    expect(theme()).toBe('light');
    expect(barColor()).toBe('#f7f7f5');
    expect(localStorage.getItem('theme')).toBe('light');
  });

  it('o menu mostra as 3 opções, marca a atual e fecha ao escolher', async () => {
    const user = userEvent.setup();
    render(<ThemeMenu />);
    const button = screen.getByRole('button', { name: 'Tema do site' });
    const option = (name: string) => screen.getByRole('button', { name });

    await user.click(button);
    expect(option('Sistema').getAttribute('aria-pressed')).toBe('true');
    expect(option('Claro').getAttribute('aria-pressed')).toBe('false');
    await user.click(option('Escuro'));
    expect(theme()).toBe('dark');
    expect(screen.queryByRole('group')).toBeNull();

    await user.click(button);
    expect(option('Escuro').getAttribute('aria-pressed')).toBe('true');
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('group')).toBeNull();
  });
});
