import { render, screen, waitFor } from '@testing-library/react';
import { useRouter } from 'next/router';
import type { Categoria, Curso } from '../../types';

// Mock global fetch (la usa getServerSideProps)
global.fetch = jest.fn();

// Mock de useRouter: el componente lo usa solo para router.isReady
jest.mock('next/router', () => ({
  useRouter: jest.fn()
}));

// Mock de la instancia de api y del logger
jest.mock('../../utils/api', () => ({
  __esModule: true,
  default: { get: jest.fn() }
}));

jest.mock('../../utils/logger', () => ({
  __esModule: true,
  logger: {
    error: jest.fn(),
    warn: jest.fn()
  }
}));

import CategoriaPage, { getServerSideProps } from '../../pages/categoria/[id]';

// Handles tipados de los mocks para no referenciar metodos sin bindear
const mockedApiGet = jest.requireMock<{ default: { get: jest.Mock } }>('../../utils/api').default.get;
const mockedLoggerError = jest.requireMock<{ logger: { error: jest.Mock } }>('../../utils/logger').logger.error;

const categoria: Categoria = { id: 7, nombre: 'Backend', descripcion: 'APIs' };

const curso = (id: number, titulo: string): Curso => ({
  id,
  titulo,
  descripcion: `Descripcion de ${titulo}`,
  precio: 49.9,
  valoracionMedia: 4,
  fechaCreacion: '2026-01-01',
  fechaActualizacion: '2026-01-02'
});

describe('Categoria Page', () => {
  beforeEach(() => {
    (global.fetch as jest.Mock).mockClear();
  });

  it('debe tener getServerSideProps definido', () => {
    expect(getServerSideProps).toBeDefined();
    expect(typeof getServerSideProps).toBe('function');
  });

  it('getServerSideProps debe retornar notFound para id inválido', async () => {
    const result1 = await getServerSideProps({ query: {} } as any);
    expect(result1).toEqual({ notFound: true });

    const result2 = await getServerSideProps({ query: { id: 'abc' } } as any);
    expect(result2).toEqual({ notFound: true });
  });

  it('getServerSideProps debe retornar props para id válido', async () => {
    const mockData = { id: 1, nombre: 'Test Category' };
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: () => Promise.resolve(mockData)
    });

    const result = await getServerSideProps({ query: { id: '1' } } as any);
    expect(result).toEqual({ props: { data: mockData } });
  });

  it('getServerSideProps debe retornar notFound ante 404 del backend (F1.9)', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: false,
      status: 404,
      json: () => Promise.resolve({ message: 'no existe' })
    });

    const result = await getServerSideProps({ query: { id: '999' } } as any);
    expect(result).toEqual({ notFound: true });
  });

  it('getServerSideProps debe retornar props de error ante 5xx o fallo de red (F1.9)', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: false,
      status: 500,
      json: () => Promise.resolve({})
    });

    const result500 = await getServerSideProps({ query: { id: '1' } } as any);
    expect(result500).toEqual({ props: { data: null, error: true } });

    (global.fetch as jest.Mock).mockRejectedValueOnce(new Error('ECONNREFUSED'));
    const resultRed = await getServerSideProps({ query: { id: '1' } } as any);
    expect(resultRed).toEqual({ props: { data: null, error: true } });
  });
});

describe('Categoria Page (componente)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (useRouter as jest.Mock).mockReturnValue({ isReady: true });
  });

  it('muestra el estado de carga mientras la petición está pendiente', () => {
    mockedApiGet.mockReturnValue(new Promise<never>(() => undefined));

    render(<CategoriaPage data={categoria} />);

    expect(screen.getByText('...Data Loading.....')).toBeInTheDocument();
  });

  it('renderiza los cursos de la categoría', async () => {
    mockedApiGet.mockResolvedValue({
      data: { _embedded: { cursos: [curso(1, 'Spring Boot'), curso(2, 'Quarkus')] } }
    });

    render(<CategoriaPage data={categoria} />);

    await waitFor(() => {
      expect(screen.getByText('Spring Boot')).toBeInTheDocument();
    });
    expect(screen.getByText('Quarkus')).toBeInTheDocument();
    expect(mockedLoggerError).not.toHaveBeenCalled();
  });

  it('muestra el aviso vacío cuando la respuesta no trae _embedded', async () => {
    mockedApiGet.mockResolvedValue({ data: {} });

    render(<CategoriaPage data={categoria} />);

    await waitFor(() => {
      expect(screen.getByText('Sin cursos en esta categoría')).toBeInTheDocument();
    });
    expect(mockedLoggerError).not.toHaveBeenCalled();
  });

  it('muestra el aviso vacío y registra el error si la petición rechaza', async () => {
    mockedApiGet.mockRejectedValue({ message: 'boom', response: { status: 503 } });

    render(<CategoriaPage data={categoria} />);

    await waitFor(() => {
      expect(screen.getByText('Sin cursos en esta categoría')).toBeInTheDocument();
    });
    expect(mockedLoggerError).toHaveBeenCalledWith(
      'Error al cargar los cursos de la categoría:',
      expect.objectContaining({ message: 'boom', status: 503 })
    );
  });

  it('con props de error renderiza el bloque de fallo con enlace de retorno (F1.9)', () => {
    render(<CategoriaPage data={null} error={true} />);

    expect(screen.getByText(/No se ha podido cargar la categoría/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Volver a categorías' })).toBeInTheDocument();
    expect(screen.queryByText('...Data Loading.....')).not.toBeInTheDocument();
  });
});
