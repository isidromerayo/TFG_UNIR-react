import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import MisCursos from '../../pages/mis-cursos';
import { getToken, getUser } from '../../services';
import '@testing-library/jest-dom';

// Mock services
jest.mock('../../services', () => ({
    getToken: jest.fn(),
    getUser: jest.fn()
}));

// Mock api
jest.mock('../../utils/api', () => ({
    __esModule: true,
    default: {
        get: jest.fn()
    }
}));

const mockApiGet = jest.requireMock<{ default: { get: jest.Mock } }>('../../utils/api').default.get;

// Mock logger
jest.mock('../../utils/logger', () => ({
    logger: {
        log: jest.fn(),
        warn: jest.fn(),
        error: jest.fn(),
        debug: jest.fn()
    }
}));

const mockPush = jest.fn();
jest.mock('next/router', () => ({
    useRouter: () => ({ push: mockPush })
}));

const mockUser = {
    id: 1,
    username: 'testuser',
    fullname: 'Test User',
    email: 'test@example.com'
};

const mockCursos = [
    { id: 1, titulo: 'Curso React', descripcion: 'Aprende React' },
    { id: 2, titulo: 'Curso Angular', descripcion: 'Aprende Angular' }
];

describe('MisCursos Page', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        (getToken as jest.Mock).mockReturnValue('valid-token');
        (getUser as jest.Mock).mockReturnValue(mockUser);
        mockApiGet.mockResolvedValue({ data: [] });
        mockPush.mockResolvedValue(true);
    });

    it('renders correctly', () => {
        render(<MisCursos />);

        expect(screen.getByText('Mis cursos')).toBeInTheDocument();
    });

    it('muestra el mensaje cuando no hay cursos matriculados', async () => {
        mockApiGet.mockResolvedValue({ data: [] });

        render(<MisCursos />);

        await waitFor(() => {
            expect(screen.getByText('No tienes cursos matriculados.')).toBeInTheDocument();
        });
        expect(screen.queryByText(/detalle-curso/i)).not.toBeInTheDocument();
    });

    it('muestra los cursos con la respuesta plana del backend', async () => {
        mockApiGet.mockResolvedValue({ data: mockCursos });

        render(<MisCursos />);

        await waitFor(() => {
            expect(screen.getByText('Curso React')).toBeInTheDocument();
            expect(screen.getByText('Aprende React')).toBeInTheDocument();
        });
        expect(screen.getByText('Curso Angular')).toBeInTheDocument();
        expect(screen.queryByText('No tienes cursos matriculados.')).not.toBeInTheDocument();
        // La petición se lanza sin cabeceras manuales: Authorization la añade el interceptor de utils/api.ts
        expect(mockApiGet).toHaveBeenCalledWith('/usuarios/1/cursos');
    });

    it('mantiene compatibilidad con la respuesta HAL _embedded.cursos', async () => {
        mockApiGet.mockResolvedValue({ data: { _embedded: { cursos: mockCursos } } });

        render(<MisCursos />);

        await waitFor(() => {
            expect(screen.getByText('Curso React')).toBeInTheDocument();
        });
        expect(screen.getByText('Curso Angular')).toBeInTheDocument();
    });

    it('muestra el vacío si la respuesta no contiene cursos válidos', async () => {
        mockApiGet.mockResolvedValue({ data: {} });

        render(<MisCursos />);

        await waitFor(() => {
            expect(screen.getByText('No tienes cursos matriculados.')).toBeInTheDocument();
        });
    });

    it('distingue el fallo de carga del vacio y ofrece reintentar (F6)', async () => {
        mockApiGet.mockRejectedValue({ message: 'error', response: { status: 503, data: {} } });

        render(<MisCursos />);

        await waitFor(() => {
            expect(screen.getByText(/No se han podido cargar tus cursos/)).toBeInTheDocument();
        });
        expect(screen.getByRole('button', { name: 'Reintentar' })).toBeInTheDocument();
        expect(screen.queryByText('No tienes cursos matriculados.')).not.toBeInTheDocument();

        fireEvent.click(screen.getByRole('button', { name: 'Reintentar' }));
        await waitFor(() => {
            expect(mockApiGet).toHaveBeenCalledTimes(2);
        });
    });

    it('anuncia la carga con role=status (F6)', () => {
        mockApiGet.mockReturnValue(new Promise(() => { }));

        render(<MisCursos />);

        expect(screen.getByRole('status')).toHaveTextContent('Cargando…');
    });

    it('no pide cursos y redirige a acceso si no hay usuario', async () => {
        (getUser as jest.Mock).mockReturnValue(null);

        render(<MisCursos />);

        await waitFor(() => {
            expect(mockPush).toHaveBeenCalledWith('/acceso');
        });
        expect(mockApiGet).not.toHaveBeenCalled();
    });

    it('no pide cursos y redirige a acceso si no hay token', async () => {
        (getToken as jest.Mock).mockReturnValue('');

        render(<MisCursos />);

        await waitFor(() => {
            expect(mockPush).toHaveBeenCalledWith('/acceso');
        });
        expect(mockApiGet).not.toHaveBeenCalled();
    });
});
