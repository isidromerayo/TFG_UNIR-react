import { describe, it, expect, beforeEach } from '@jest/globals';
import { render, screen } from '@testing-library/react';

// Mock global fetch
global.fetch = jest.fn();

jest.mock('next/link', () => {
  return ({ href, children }: any) => <a href={href}>{children}</a>;
});

const okJson = (data: unknown) => ({
  ok: true,
  status: 200,
  json: () => Promise.resolve(data)
});

describe('Valoracion Page', () => {
  beforeEach(() => {
    (global.fetch as jest.Mock).mockClear();
  });

  it('debe tener getServerSideProps definido', async () => {
    const pageModule = await import('../../pages/valoracion/[id]');
    expect(pageModule.getServerSideProps).toBeDefined();
    expect(typeof pageModule.getServerSideProps).toBe('function');
  });

  it('getServerSideProps debe retornar notFound para id inválido', async () => {
    const { getServerSideProps } = await import('../../pages/valoracion/[id]');
    
    const result1 = await getServerSideProps({ query: {} } as any);
    expect(result1).toEqual({ notFound: true });

    const result2 = await getServerSideProps({ query: { id: 'abc' } } as any);
    expect(result2).toEqual({ notFound: true });
  });

  it('getServerSideProps debe retornar props para id válido', async () => {
    const mockValoracion = { id: 1, puntuacion: 5, comentario: 'Excelente' };
    const mockCurso = { id: 1, titulo: 'Test Course' };
    const mockAlumno = { id: 1, nombre: 'Test', apellidos: 'User' };

    (global.fetch as jest.Mock)
      .mockResolvedValueOnce(okJson(mockValoracion))
      .mockResolvedValueOnce(okJson(mockCurso))
      .mockResolvedValueOnce(okJson(mockAlumno));

    const { getServerSideProps } = await import('../../pages/valoracion/[id]');
    
    const result = await getServerSideProps({ query: { id: '1' } } as any);
    expect(result).toEqual({ 
      props: { 
        data: { 
          valoracion: mockValoracion, 
          curso: mockCurso, 
          alumno: mockAlumno 
        } 
      } 
    });
  });

  it('getServerSideProps debe retornar notFound si el backend responde 404 (F1.9)', async () => {
    (global.fetch as jest.Mock)
      .mockResolvedValueOnce({ ok: false, status: 404, json: () => Promise.resolve({}) })
      .mockResolvedValueOnce({ ok: false, status: 404, json: () => Promise.resolve({}) })
      .mockResolvedValueOnce({ ok: false, status: 404, json: () => Promise.resolve({}) });

    const { getServerSideProps } = await import('../../pages/valoracion/[id]');

    const result = await getServerSideProps({ query: { id: '1' } } as any);
    expect(result).toEqual({ notFound: true });
  });

  it('getServerSideProps debe retornar props de error ante 5xx sin propagar el payload (F1.9)', async () => {
    (global.fetch as jest.Mock)
      .mockResolvedValueOnce(okJson({ id: 1, puntuacion: 5 }))
      .mockResolvedValueOnce({ ok: false, status: 503, json: () => Promise.resolve({ error: 'boom' }) })
      .mockResolvedValueOnce(okJson({ id: 1 }));

    const { getServerSideProps } = await import('../../pages/valoracion/[id]');

    const result = await getServerSideProps({ query: { id: '1' } } as any);
    expect(result).toEqual({ props: { data: null, error: true } });
  });

  it('getServerSideProps debe retornar props de error ante fallo de red (F1.9)', async () => {
    (global.fetch as jest.Mock)
      .mockRejectedValueOnce(new Error('ECONNREFUSED'))
      .mockRejectedValueOnce(new Error('ECONNREFUSED'))
      .mockRejectedValueOnce(new Error('ECONNREFUSED'));

    const { getServerSideProps } = await import('../../pages/valoracion/[id]');

    const result = await getServerSideProps({ query: { id: '1' } } as any);
    expect(result).toEqual({ props: { data: null, error: true } });
  });

  it('la página con props de error renderiza bloque de fallo con enlace (F1.9)', async () => {
    const ValoracionPage = (await import('../../pages/valoracion/[id]')).default;

    render(<ValoracionPage data={null} error={true} />);

    expect(screen.getByText(/No se ha podido cargar la opinión/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Volver al inicio' })).toBeInTheDocument();
  });
});
