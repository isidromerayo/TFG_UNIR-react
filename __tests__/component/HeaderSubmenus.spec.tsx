import { render, fireEvent, screen } from '@testing-library/react';
import '@testing-library/jest-dom';

jest.mock('next/router', () => ({
  useRouter: () => ({ route: '/', pathname: '/', query: {}, asPath: '/', push: jest.fn() }),
}));
jest.mock('next/link', () => {
  return ({ href, children, ...rest }: any) => <a href={href} {...rest}>{children}</a>;
});
jest.mock('next/image', () => {
  // eslint-disable-next-line @next/next/no-img-element
  return ({ alt, ...rest }: any) => <img alt={alt} {...rest} />;
});
jest.mock('../../utils/api', () => ({
  __esModule: true,
  default: { get: jest.fn() },
}));
jest.mock('../../utils/logger', () => ({
  logger: { log: jest.fn(), warn: jest.fn(), error: jest.fn(), debug: jest.fn() },
}));
jest.mock('../../services', () => ({
  getToken: jest.fn(() => 'token-fijo'),
  removeToken: jest.fn(),
  removeUser: jest.fn(),
}));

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
    const { container } = render(<HeaderComponent />);

    const padre = screen.getByRole('link', { name: /categorías/i });
    fireEvent.click(padre);

    const submenu = padre.parentElement?.querySelector('ul');
    expect(submenu?.className).toContain('dropdown-active');
  });

  it('en escritorio el click no alterna (lo gestiona el CSS)', () => {
    movil(false);
    const { container } = render(<HeaderComponent />);

    const padre = screen.getByRole('link', { name: /categorías/i });
    fireEvent.click(padre);

    const submenu = padre.parentElement?.querySelector('ul');
    expect(submenu?.className || '').not.toContain('dropdown-active');
    void container;
  });
});
