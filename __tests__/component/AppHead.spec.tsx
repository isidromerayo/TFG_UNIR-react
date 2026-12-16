import '@testing-library/jest-dom';

describe('titulo global (F5)', () => {
  // next/head exige el headManager del runtime de Next (ausente en jsdom),
  // por lo que la verificacion es estructural: el titulo vive en _app via
  // next/head, no en _document (Next 16 lo vaciaba en cliente, EmptyTitle).
  it('_app declara el title via next/head', () => {
    const src = require('fs').readFileSync(require.resolve('../../pages/_app'), 'utf8');
    expect(src).toContain("import Head from 'next/head'");
    expect(src).toContain('<title>Frontend - React</title>');
  });

  it('_document conserva lang=es y theme-color sin title', () => {
    const src = require('fs').readFileSync(require.resolve('../../pages/_document'), 'utf8');
    expect(src).toContain('<Html lang="es">');
    expect(src).toContain('name="theme-color"');
    expect(src).not.toContain('<title>');
  });
});
