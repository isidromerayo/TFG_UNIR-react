import { render, screen, waitFor } from '@testing-library/react';
import MisDatos from '../../pages/mis-datos';
import { getUser, getToken } from '../../services';

// Mock services
jest.mock('../../services', () => ({
    getUser: jest.fn(),
    getToken: jest.fn()
}));

const mockPush = jest.fn();
jest.mock('next/router', () => ({
    useRouter: () => ({ push: mockPush })
}));

const mockUser = {
    id: 1,
    username: 'testuser',
    fullname: 'Test User',
    email: 'test@example.com',
    rol: 'user'
};

describe('MisDatos Page', () => {

    beforeEach(() => {
        jest.clearAllMocks();
        (getToken as jest.Mock).mockReturnValue('valid-token');
        (getUser as jest.Mock).mockReturnValue(null);
        mockPush.mockResolvedValue(true);
    });

    it('renders user data when user is logged in', () => {
        (getUser as jest.Mock).mockReturnValue(mockUser);
        render(<MisDatos />);

        expect(screen.getByText('Mis datos')).toBeInTheDocument();
        expect(screen.getByText('Nombre y apellidos')).toBeInTheDocument();
        expect(screen.getByText('Test User')).toBeInTheDocument();
        expect(screen.getByText('Correo electrónico')).toBeInTheDocument();
        expect(screen.getByText('testuser')).toBeInTheDocument();
    });

    it('muestra el estado sin sesión y redirige a acceso si no hay token', async () => {
        (getToken as jest.Mock).mockReturnValue('');
        render(<MisDatos />);

        // F6: no es una pagina en blanco: estado "sin sesion" con accion
        expect(screen.getByText('Mis datos')).toBeInTheDocument();
        expect(screen.getByText('No has iniciado sesión.')).toBeInTheDocument();
        expect(screen.getByRole('link', { name: 'Accede a tu cuenta para ver tus datos' })).toBeInTheDocument();
        await waitFor(() => {
            expect(mockPush).toHaveBeenCalledWith('/acceso');
        });
    });
});
