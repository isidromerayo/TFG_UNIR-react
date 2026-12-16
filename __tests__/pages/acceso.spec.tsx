import { render, fireEvent, waitFor, screen } from '@testing-library/react';
import { useRouter } from 'next/router';
import Acceso from '../../pages/acceso';

// Mock de useRouter
jest.mock('next/router', () => ({
  useRouter: jest.fn()
}));

// Mock de la instancia de api y de SweetAlert2
jest.mock('../../utils/api', () => ({
  __esModule: true,
  default: { post: jest.fn() }
}));

jest.mock('sweetalert2', () => ({
  __esModule: true,
  default: { fire: jest.fn() }
}));

// Handles de los mocks (tipados para evitar accesos inseguros)
const mockPost = jest.requireMock<{ default: { post: jest.Mock } }>('../../utils/api').default.post;
const mockFire = jest.requireMock<{ default: { fire: jest.Mock } }>('sweetalert2').default.fire;
const mockPush = jest.fn();

describe('Acceso Page', () => {
  beforeEach(() => {
    (useRouter as jest.Mock).mockReturnValue({ push: mockPush });
    jest.clearAllMocks();
  });

  it('renders acceso form correctly', () => {
    render(<Acceso />);

    expect(screen.getByRole('heading', { name: /acceso a tu cuenta/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/correo electrónico/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/contraseña/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /iniciar sesión/i })).toBeInTheDocument();
  });

  it('debería loguear correctamente al enviar el formulario', async () => {
    mockPost.mockResolvedValue({ data: { token: 'fake-token' } });
    render(<Acceso />);

    fireEvent.change(screen.getByLabelText(/correo electrónico/i), { target: { value: 'test@example.com' } });
    fireEvent.change(screen.getByLabelText(/contraseña/i), { target: { value: 'password123' } });
    fireEvent.click(screen.getByRole('button', { name: /iniciar sesión/i }));

    await waitFor(() => {
      expect(mockPost).toHaveBeenCalledWith(
        expect.stringContaining('/auth'),
        expect.objectContaining({
          email: 'test@example.com',
          password: 'password123'
        })
      );
      expect(mockFire).toHaveBeenCalledWith('Acceso', 'Sesión iniciada correctamente');
      expect(mockPush).toHaveBeenCalledWith('/mis-cursos');
    });
  });

  it('debería notificar el error de acceso', async () => {
    mockPost.mockRejectedValue(new Error('Acceso denegado'));
    render(<Acceso />);

    fireEvent.change(screen.getByLabelText(/correo electrónico/i), { target: { value: 'test@example.com' } });
    fireEvent.change(screen.getByLabelText(/contraseña/i), { target: { value: 'password123' } });
    fireEvent.click(screen.getByRole('button', { name: /iniciar sesión/i }));

    await waitFor(() => {
      expect(mockFire).toHaveBeenCalledWith('Problemas acceso', 'No se ha podido logear, revise usuario/contraseña', 'error');
      expect(mockPush).not.toHaveBeenCalled();
    });
  });

  it('debería mantener el aviso de credenciales con 401', async () => {
    mockPost.mockRejectedValue({ response: { status: 401, data: { message: 'Bad credentials' } } });
    render(<Acceso />);

    fireEvent.change(screen.getByLabelText(/correo electrónico/i), { target: { value: 'test@example.com' } });
    fireEvent.change(screen.getByLabelText(/contraseña/i), { target: { value: 'password123' } });
    fireEvent.click(screen.getByRole('button', { name: /iniciar sesión/i }));

    await waitFor(() => {
      expect(mockFire).toHaveBeenCalledWith('Problemas acceso', 'No se ha podido logear, revise usuario/contraseña', 'error');
    });
  });

  it('debería mostrar los segundos de Retry-After cuando el login responde 429', async () => {
    mockPost.mockRejectedValue({ response: { status: 429, headers: { 'retry-after': '45' } } });
    render(<Acceso />);

    fireEvent.change(screen.getByLabelText(/correo electrónico/i), { target: { value: 'test@example.com' } });
    fireEvent.change(screen.getByLabelText(/contraseña/i), { target: { value: 'password123' } });
    fireEvent.click(screen.getByRole('button', { name: /iniciar sesión/i }));

    await waitFor(() => {
      expect(mockFire).toHaveBeenCalledWith('Problemas acceso', 'Demasiados intentos seguidos, vuelva a intentarlo en 45 segundos', 'error');
    });
  });

  it('debería usar el mensaje de bloqueo genérico si el 429 no trae Retry-After', async () => {
    mockPost.mockRejectedValue({ response: { status: 429 } });
    render(<Acceso />);

    fireEvent.change(screen.getByLabelText(/correo electrónico/i), { target: { value: 'test@example.com' } });
    fireEvent.change(screen.getByLabelText(/contraseña/i), { target: { value: 'password123' } });
    fireEvent.click(screen.getByRole('button', { name: /iniciar sesión/i }));

    await waitFor(() => {
      expect(mockFire).toHaveBeenCalledWith('Problemas acceso', 'Demasiados intentos seguidos, espere unos minutos y vuelva a intentarlo', 'error');
    });
  });

  it('debería avisar de falta de permisos si el login responde 403', async () => {
    mockPost.mockRejectedValue({ response: { status: 403 } });
    render(<Acceso />);

    fireEvent.change(screen.getByLabelText(/correo electrónico/i), { target: { value: 'test@example.com' } });
    fireEvent.change(screen.getByLabelText(/contraseña/i), { target: { value: 'password123' } });
    fireEvent.click(screen.getByRole('button', { name: /iniciar sesión/i }));

    await waitFor(() => {
      expect(mockFire).toHaveBeenCalledWith('Problemas acceso', 'No tiene permiso para realizar esta operación', 'error');
    });
  });

  it('declara autocomplete y spellcheck en los campos (F3.1/F3.2)', () => {
    render(<Acceso />);
    const email = document.getElementById('inputEmail') as HTMLInputElement;
    expect(email.getAttribute('autoComplete') || email.getAttribute('autocomplete')).toBe('email');
    expect(email.getAttribute('spellcheck')).toBe('false');
    const pass = document.getElementById('inputPassword') as HTMLInputElement;
    expect(pass.getAttribute('autoComplete') || pass.getAttribute('autocomplete')).toBe('current-password');
  });
});