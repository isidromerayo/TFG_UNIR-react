import { render, fireEvent, screen } from '@testing-library/react';
import '@testing-library/jest-dom';

jest.mock('next/router', () => require('../support/mocks').mockNextRouter());
jest.mock('next/link', () => require('../support/mocks').mockNextLink());
jest.mock('next/image', () => require('../support/mocks').mockNextImage());
jest.mock('../../utils/api', () => require('../support/mocks').mockApi());
jest.mock('../../utils/logger', () => require('../support/mocks').mockLogger());
jest.mock('../../services', () => require('../support/mocks').mockServices('token-fijo'));

import HeaderComponent from '../../components/HeaderComponent';

const movil = (matches: boolean) => {
  (global as any).matchMedia = jest.fn().mockImplementation((q: string) => ({
    matches, media: q, addListener: jest.fn(), removeListener: jest.fn(),
    addEventListener: jest.fn(), removeEventListener: jest.fn(), dispatchEvent: jest.fn(),
  }));
};

describe('submenús del drawer móvil (F6)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    const api = require('../../utils/api').default;
    api.get.mockResolvedValue({ data: { _embedded: { categorias: [] } } });
  });

  it('en móvil el click del enlace padre marca dropdown-active sin navegar', () => {
    movil(true);
    render(<HeaderComponent />);

    const padre = screen.getByRole('link', { name: /categorías/i });
    fireEvent.click(padre);

    const submenu = padre.parentElement?.querySelector('ul');
    expect(submenu?.className).toContain('dropdown-active');
  });

  it('en escritorio el click no alterna (lo gestiona el CSS)', () => {
    movil(false);
    render(<HeaderComponent />);

    const padre = screen.getByRole('link', { name: /categorías/i });
    fireEvent.click(padre);

    const submenu = padre.parentElement?.querySelector('ul');
    expect(submenu?.className || '').not.toContain('dropdown-active');
  });

  it('en móvil el click del enlace padre Privado alterna su submenú', async () => {
    movil(true);
    render(<HeaderComponent />);

    const padre = await screen.findByRole('link', { name: /privado/i });
    fireEvent.click(padre);

    const submenu = padre.parentElement?.querySelector('ul');
    expect(submenu?.className).toContain('dropdown-active');
  });
});
