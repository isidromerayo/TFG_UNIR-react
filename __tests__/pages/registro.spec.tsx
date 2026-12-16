
import { render, fireEvent, waitFor, screen } from '@testing-library/react';
import { useRouter } from 'next/router';
import Swal from 'sweetalert2';
import api from '../../utils/api';
import Registro from '../../pages/registro';

// Mock de useRouter
jest.mock('next/router', () => ({
    useRouter: jest.fn()
}));

// Mock de Swal.fire
jest.mock('sweetalert2', () => ({
    fire: jest.fn()
}));

// Mock de la instancia de api
jest.mock('../../utils/api');
const mockedApi = api as jest.Mocked<typeof api>;
const mockPost = jest.requireMock<{ default: { post: jest.Mock } }>('../../utils/api').default.post;

describe('Registro Page', () => {
    const mockPush = jest.fn();

    beforeEach(() => {
        (useRouter as jest.Mock).mockReturnValue({ push: mockPush });
        jest.clearAllMocks();
    });

    it('renders registro form correctly', () => {
        render(<Registro />);

        expect(screen.getByRole('heading', { name: /registro de usuario/i })).toBeInTheDocument();
        expect(screen.getByLabelText(/nombre \(\*\)/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/apellidos \(\*\)/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/correo electrónico \(\*\)/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/contraseña \(\*\)/i)).toBeInTheDocument();
        expect(screen.getByText(/entre 8 y 72 caracteres/i)).toBeInTheDocument();
        expect(screen.getByRole("button", { name: /registrar/i })).toBeInTheDocument();
        expect(screen.getByRole("button", { name: /borrar/i })).toBeInTheDocument();
    });

    it('rejects a password shorter than 8 characters without calling the API', async () => {
        render(<Registro />);

        fireEvent.change(screen.getByLabelText(/nombre \(\*\)/i), { target: { value: 'Juan' } });
        fireEvent.change(screen.getByLabelText(/apellidos \(\*\)/i), { target: { value: 'Perez' } });
        fireEvent.change(screen.getByLabelText(/correo electrónico \(\*\)/i), { target: { value: 'juan@example.com' } });
        fireEvent.change(screen.getByLabelText(/contraseña \(\*\)/i), { target: { value: '1234567' } });

        fireEvent.click(screen.getByRole("button", { name: /registrar/i }));

        await waitFor(() => {
            expect(screen.getByText('La contraseña debe tener al menos 8 caracteres')).toBeInTheDocument();
        });
        expect(mockPost).not.toHaveBeenCalled();
    });

    it('rejects a password longer than 72 characters without calling the API', async () => {
        render(<Registro />);

        fireEvent.change(screen.getByLabelText(/nombre \(\*\)/i), { target: { value: 'Juan' } });
        fireEvent.change(screen.getByLabelText(/apellidos \(\*\)/i), { target: { value: 'Perez' } });
        fireEvent.change(screen.getByLabelText(/correo electrónico \(\*\)/i), { target: { value: 'juan@example.com' } });
        fireEvent.change(screen.getByLabelText(/contraseña \(\*\)/i), { target: { value: 'a'.repeat(73) } });

        fireEvent.click(screen.getByRole("button", { name: /registrar/i }));

        await waitFor(() => {
            expect(screen.getByText('La contraseña no puede superar los 72 caracteres')).toBeInTheDocument();
        });
        expect(mockPost).not.toHaveBeenCalled();
    });

    it('shows validation errors when submitting empty form', async () => {
        render(<Registro />);
        const submitButton = screen.getByRole("button", { name: /registrar/i });

        fireEvent.click(submitButton);

        await waitFor(() => {
            expect(screen.getByText('nombre is a required field')).toBeInTheDocument();
            expect(screen.getByText('apellidos is a required field')).toBeInTheDocument();
            expect(screen.getByText('email is a required field')).toBeInTheDocument();
            expect(screen.getByText('password is a required field')).toBeInTheDocument();
        });
    });



    it('successfully registers a user', async () => {
        mockedApi.post.mockResolvedValue({ data: {} });
        render(<Registro />);

        fireEvent.change(screen.getByLabelText(/nombre \(\*\)/i), { target: { value: 'Juan' } });
        fireEvent.change(screen.getByLabelText(/apellidos \(\*\)/i), { target: { value: 'Perez' } });
        fireEvent.change(screen.getByLabelText(/correo electrónico \(\*\)/i), { target: { value: 'juan@example.com' } });
        fireEvent.change(screen.getByLabelText(/contraseña \(\*\)/i), { target: { value: 'password123' } });

        fireEvent.click(screen.getByRole("button", { name: /registrar/i }));

        await waitFor(() => {
            expect(mockedApi.post).toHaveBeenCalledWith(
                expect.stringContaining('/usuarios'),
                expect.objectContaining({
                    nombre: 'Juan',
                    apellidos: 'Perez',
                    email: 'juan@example.com',
                    password: 'password123',
                    estado: 'P'
                })
            );
            expect(Swal.fire).toHaveBeenCalledWith(expect.objectContaining({
                title: 'Alta',
                icon: 'success'
            }));
            expect(mockPush).toHaveBeenCalledWith('/acceso');
        });
    });

    it('handles registration error with message', async () => {
        const errorMessage = 'User already exists';
        mockedApi.post.mockRejectedValue({
            response: {
                data: { message: errorMessage }
            }
        });

        render(<Registro />);

        fireEvent.change(screen.getByLabelText(/nombre \(\*\)/i), { target: { value: 'Juan' } });
        fireEvent.change(screen.getByLabelText(/apellidos \(\*\)/i), { target: { value: 'Perez' } });
        fireEvent.change(screen.getByLabelText(/correo electrónico \(\*\)/i), { target: { value: 'juan@example.com' } });
        fireEvent.change(screen.getByLabelText(/contraseña \(\*\)/i), { target: { value: 'password123' } });

        fireEvent.click(screen.getByRole("button", { name: /registrar/i }));

        await waitFor(() => {
            expect(Swal.fire).toHaveBeenCalledWith(expect.objectContaining({
                title: 'Alta de usuario',
                text: expect.stringContaining(errorMessage),
                icon: 'error'
            }));
        });
    });

    it('handles registration error with errors array', async () => {
        const errorMessage = 'Invalid data';
        mockedApi.post.mockRejectedValue({
            response: {
                data: { errors: [{ message: errorMessage }] }
            }
        });

        render(<Registro />);

        fireEvent.change(screen.getByLabelText(/nombre \(\*\)/i), { target: { value: 'Juan' } });
        fireEvent.change(screen.getByLabelText(/apellidos \(\*\)/i), { target: { value: 'Perez' } });
        fireEvent.change(screen.getByLabelText(/correo electrónico \(\*\)/i), { target: { value: 'juan@example.com' } });
        fireEvent.change(screen.getByLabelText(/contraseña \(\*\)/i), { target: { value: 'password123' } });

        fireEvent.click(screen.getByRole("button", { name: /registrar/i }));

        await waitFor(() => {
            expect(Swal.fire).toHaveBeenCalledWith(expect.objectContaining({
                text: expect.stringContaining(errorMessage),
            }));
        });
    });

    it('handles 400 error', async () => {
        mockedApi.post.mockRejectedValue({
            response: { status: 400 }
        });

        render(<Registro />);

        fireEvent.change(screen.getByLabelText(/nombre \(\*\)/i), { target: { value: 'Juan' } });
        fireEvent.change(screen.getByLabelText(/apellidos \(\*\)/i), { target: { value: 'Perez' } });
        fireEvent.change(screen.getByLabelText(/correo electrónico \(\*\)/i), { target: { value: 'juan@example.com' } });
        fireEvent.change(screen.getByLabelText(/contraseña \(\*\)/i), { target: { value: 'password123' } });

        fireEvent.click(screen.getByRole("button", { name: /registrar/i }));

        await waitFor(() => {
            expect(Swal.fire).toHaveBeenCalledWith(expect.objectContaining({
                text: expect.stringContaining('Los datos proporcionados no son válidos'),
            }));
        });
    });

    it('handles 409 error', async () => {
        mockedApi.post.mockRejectedValue({
            response: { status: 409 }
        });

        render(<Registro />);

        fireEvent.change(screen.getByLabelText(/nombre \(\*\)/i), { target: { value: 'Juan' } });
        fireEvent.change(screen.getByLabelText(/apellidos \(\*\)/i), { target: { value: 'Perez' } });
        fireEvent.change(screen.getByLabelText(/correo electrónico \(\*\)/i), { target: { value: 'juan@example.com' } });
        fireEvent.change(screen.getByLabelText(/contraseña \(\*\)/i), { target: { value: 'password123' } });

        fireEvent.click(screen.getByRole("button", { name: /registrar/i }));

        await waitFor(() => {
            expect(Swal.fire).toHaveBeenCalledWith(expect.objectContaining({
                text: expect.stringContaining('El usuario ya existe'),
            }));
        });
    });

    it('handles timeout error', async () => {
        mockedApi.post.mockRejectedValue({
            code: 'ECONNABORTED'
        });

        render(<Registro />);

        fireEvent.change(screen.getByLabelText(/nombre \(\*\)/i), { target: { value: 'Juan' } });
        fireEvent.change(screen.getByLabelText(/apellidos \(\*\)/i), { target: { value: 'Perez' } });
        fireEvent.change(screen.getByLabelText(/correo electrónico \(\*\)/i), { target: { value: 'juan@example.com' } });
        fireEvent.change(screen.getByLabelText(/contraseña \(\*\)/i), { target: { value: 'password123' } });

        fireEvent.click(screen.getByRole("button", { name: /registrar/i }));

        await waitFor(() => {
            expect(Swal.fire).toHaveBeenCalledWith(expect.objectContaining({
                text: expect.stringContaining('Tiempo de espera agotado'),
            }));
        });
    });

    it('handles generic connection error', async () => {
        mockedApi.post.mockRejectedValue({
            // No response structure
        });

        render(<Registro />);

        fireEvent.change(screen.getByLabelText(/nombre \(\*\)/i), { target: { value: 'Juan' } });
        fireEvent.change(screen.getByLabelText(/apellidos \(\*\)/i), { target: { value: 'Perez' } });
        fireEvent.change(screen.getByLabelText(/correo electrónico \(\*\)/i), { target: { value: 'juan@example.com' } });
        fireEvent.change(screen.getByLabelText(/contraseña \(\*\)/i), { target: { value: 'password123' } });

        fireEvent.click(screen.getByRole("button", { name: /registrar/i }));

        await waitFor(() => {
            expect(Swal.fire).toHaveBeenCalledWith(expect.objectContaining({
                text: expect.stringContaining('Error de conexión con el servidor'),
            }));
        });
    });

    it('handles 500 error', async () => {
        mockedApi.post.mockRejectedValue({
            response: { status: 500 }
        });

        render(<Registro />);

        fireEvent.change(screen.getByLabelText(/nombre \(\*\)/i), { target: { value: 'Juan' } });
        fireEvent.change(screen.getByLabelText(/apellidos \(\*\)/i), { target: { value: 'Perez' } });
        fireEvent.change(screen.getByLabelText(/correo electrónico \(\*\)/i), { target: { value: 'juan@example.com' } });
        fireEvent.change(screen.getByLabelText(/contraseña \(\*\)/i), { target: { value: 'password123' } });

        fireEvent.click(screen.getByRole("button", { name: /registrar/i }));

        await waitFor(() => {
            expect(Swal.fire).toHaveBeenCalledWith(expect.objectContaining({
                title: 'Alta de usuario',
                text: 'Ha habido problemas con su registro',
                icon: 'error'
            }));
        });
    });

    it('resets form when clicking borrar', async () => {
        render(<Registro />);
        const emailInput = screen.getByLabelText(/correo electrónico \(\*\)/i) as HTMLInputElement;
        fireEvent.change(emailInput, { target: { value: 'something' } });

        const resetButton = screen.getByRole("button", { name: /borrar/i });
        fireEvent.click(resetButton);

        await waitFor(() => {
            expect(emailInput.value).toBe('');
        });
    });

  it('declara autocomplete, spellcheck y errores aria-vinculados (F3)', () => {
    render(<Registro />);
    const email = document.getElementById('email') as HTMLInputElement;
    expect(email.getAttribute('autocomplete')).toBe('email');
    expect(email.getAttribute('spellcheck')).toBe('false');
    expect((document.getElementById('nombre') as HTMLInputElement).getAttribute('autocomplete')).toBe('given-name');
    expect((document.getElementById('apellidos') as HTMLInputElement).getAttribute('autocomplete')).toBe('family-name');
    expect((document.getElementById('pass') as HTMLInputElement).getAttribute('autocomplete')).toBe('new-password');
    expect(email.getAttribute('aria-describedby')).toBe('email-error');
  });
});