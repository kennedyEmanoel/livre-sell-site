// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { WaitlistForm } from '@/components/form/waitlist-form';

const fetchMock = vi.fn();

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal('fetch', fetchMock);
  window.scrollTo = vi.fn();
  sessionStorage.clear();
});
afterEach(cleanup);

const reply = (status: number, body: object) =>
  fetchMock.mockResolvedValue(Response.json(body, { status }));

function renderForm(isFull = false) {
  render(<WaitlistForm isFull={isFull} shareUrl="https://exemplo.com" />);
  return userEvent.setup();
}

type User = ReturnType<typeof renderForm>;

const nameInput = () => screen.getByLabelText('Qual é o seu nome?');
const whatsappInput = () =>
  screen.getByLabelText<HTMLInputElement>(/Qual é o seu WhatsApp/);
const button = (name: string) => screen.getByRole('button', { name });

async function goToSummary(user: User) {
  await user.type(nameInput(), 'Maria Souza{Enter}');
  await user.type(whatsappInput(), '11987654321{Enter}');
  await user.click(button('Doces'));
  await user.click(button('Caderno'));
}

async function submit(user: User) {
  await user.click(screen.getByRole('checkbox'));
  await user.click(button('Garantir minha vaga'));
}

describe('WaitlistForm', () => {
  it('vai do nome ao sucesso e envia as respostas', async () => {
    sessionStorage.setItem('utm_source', 'instagram');
    reply(201, { status: 'created', hasSpot: true });
    const user = renderForm();
    await goToSummary(user);

    expect(screen.getByText('Maria Souza')).toBeDefined();
    expect(screen.getByText('(11) 9 8765-4321')).toBeDefined();
    await submit(user);

    const title = await screen.findByRole('heading', {
      name: 'Sua vaga está garantida, Maria!',
    });
    expect(document.activeElement).toBe(title);
    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual({
      name: 'Maria Souza',
      whatsapp: '11987654321',
      sells: 'SWEETS',
      currentMethod: 'NOTEBOOK',
      consent: true,
      source: 'instagram',
      website: '',
    });
    const share = screen.getByRole('link', { name: /Indicar/ });
    const url = new URL(share.getAttribute('href')!);
    expect(url.origin).toBe('https://wa.me');
    expect(url.searchParams.get('text')).toMatch(/https:\/\/exemplo\.com$/);
  });

  it('mostra o erro e não avança', async () => {
    const user = renderForm();
    await user.click(button('Continuar'));
    expect(screen.getByRole('alert').textContent).toBe(
      'Digite seu nome para continuar.',
    );

    await user.type(nameInput(), 'Ana{Enter}');
    expect(screen.queryByRole('alert')).toBeNull();
    await user.type(whatsappInput(), '98765{Enter}');
    expect(screen.getByRole('alert').textContent).toBe(
      'Digite o WhatsApp com DDD.',
    );
    expect(screen.getByText('2 de 5')).toBeDefined();
  });

  it('exige o consentimento antes de enviar', async () => {
    const user = renderForm();
    await goToSummary(user);
    await user.click(button('Garantir minha vaga'));
    expect(screen.getByRole('alert').textContent).toMatch(/Marque a caixa/);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('leva o foco para a pergunta nova e aceita as letras A a D', async () => {
    const user = renderForm();
    await user.type(nameInput(), 'Ana{Enter}');
    expect(document.activeElement).toBe(whatsappInput());
    await user.keyboard('11987654321{Enter}');
    expect(document.activeElement).toBe(
      screen.getByRole('group', { name: 'O que você vende?' }),
    );
    await user.keyboard('b');
    expect(screen.getByText('4 de 5')).toBeDefined();
    await user.keyboard('D');
    expect(screen.getByText('Moda íntima')).toBeDefined();
    expect(screen.getByText('Não anoto')).toBeDefined();
  });

  it('volta uma pergunta sem perder as respostas', async () => {
    const user = renderForm();
    await goToSummary(user);
    await user.click(button('Voltar'));
    const notebook = await screen.findByRole('button', { name: 'Caderno' });
    expect(notebook.getAttribute('aria-pressed')).toBe('true');

    await user.click(button('Voltar'));
    await screen.findByText('3 de 5');
    await user.click(button('Voltar'));
    await screen.findByText('2 de 5');
    expect(whatsappInput().value).toBe('(11) 9 8765-4321');
  });

  it('avisa quem já está na lista', async () => {
    reply(200, { status: 'already_registered', hasSpot: true });
    const user = renderForm();
    await goToSummary(user);
    await submit(user);
    await screen.findByRole('heading', {
      name: 'Você já está na lista, Maria!',
    });
  });

  it('não promete vaga a quem entrou na lista geral', async () => {
    reply(201, { status: 'created', hasSpot: false });
    const user = renderForm();
    await goToSummary(user);
    await submit(user);
    await screen.findByRole('heading', {
      name: 'Você está na lista de espera, Maria!',
    });
    expect(screen.queryByText(/garantida/)).toBeNull();
  });

  it('mantém as respostas quando o envio falha e permite tentar de novo', async () => {
    fetchMock.mockRejectedValueOnce(new TypeError('sem internet'));
    const user = renderForm();
    await goToSummary(user);
    await submit(user);
    await waitFor(() =>
      expect(screen.getByRole('alert').textContent).toMatch(/internet/),
    );

    reply(201, { status: 'created', hasSpot: true });
    await user.click(button('Garantir minha vaga'));
    await screen.findByRole('heading', { name: /garantida/ });
  });

  it('permite corrigir um dígito no meio do WhatsApp', async () => {
    const user = renderForm();
    await user.type(nameInput(), 'Ana{Enter}');
    const input = whatsappInput();
    await user.type(input, '11987654321');
    // Apaga o 8 e digita 7 no lugar: (11) 9 8|765-4321
    input.setSelectionRange(8, 8);
    await user.keyboard('{Backspace}7');
    expect(input.value).toBe('(11) 9 7765-4321');
    expect(input.selectionStart).toBe(8);
  });
});
