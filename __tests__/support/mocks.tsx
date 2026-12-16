/**
 * Fábricas compartidas de `jest.mock` para las suites de `__tests__`.
 * Uso: jest.mock('next/link', () => require('../support/mocks').mockNextLink());
 *
 * No usar `__mocks__/` raíz: una carpeta adyacente a node_modules se aplica
 * automáticamente a todas las suites y estos mocks son por spec.
 */

type RouterOverrides = () => Record<string, unknown>;

export function mockNextRouter(overrides: RouterOverrides = () => ({})) {
  return {
    useRouter: () => ({
      route: '/',
      pathname: '/',
      query: {},
      asPath: '/',
      push: jest.fn(),
      ...overrides(),
    }),
  };
}

export function mockNextLink() {
  return function MockLink({ href, children, ...rest }: any) {
    return <a href={href} {...rest}>{children}</a>;
  };
}

export function mockNextImage() {
  return function MockImage({ alt, ...rest }: any) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img alt={alt} {...rest} />;
  };
}

export function mockLogger() {
  return {
    logger: {
      log: jest.fn(),
      warn: jest.fn(),
      error: jest.fn(),
      debug: jest.fn(),
    },
  };
}

export function mockApi() {
  return {
    __esModule: true,
    default: {
      get: jest.fn(),
      post: jest.fn(),
    },
  };
}

export function mockServices(token: string | null = null) {
  return {
    getToken: jest.fn(() => token),
    removeToken: jest.fn(),
    removeUser: jest.fn(),
  };
}

export function mockSwal() {
  return {
    __esModule: true,
    default: {
      fire: jest.fn().mockResolvedValue(undefined),
    },
  };
}
