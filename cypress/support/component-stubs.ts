/**
 * Stubs compartidos por los tests de componente Cypress: intercept de
 * categorías (con delay/error/body opcionales) y siembra del token en
 * localStorage. Evita repetir el mismo bloque de `cy.intercept` en cada test.
 */
interface CategoriasStubOptions {
  statusCode?: number;
  body?: unknown;
  delay?: number;
}

export function stubCategorias(options: CategoriasStubOptions = {}): void {
  const { statusCode = 200, body = { _embedded: { categorias: [] } }, delay } = options;
  cy.intercept('GET', '**/categorias*', {
    statusCode,
    body,
    ...(delay !== undefined ? { delay } : {}),
  }).as('getCategorias');
}

export function iniciarSesionFalsa(token = 'fake-jwt-token'): void {
  cy.window().then((win) => {
    win.localStorage.setItem('token', token);
  });
}
