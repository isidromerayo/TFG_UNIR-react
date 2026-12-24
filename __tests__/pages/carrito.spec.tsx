import { render, fireEvent, waitFor, act } from '@testing-library/react';
import Carrito from '../../pages/carrito';
import { useCartStore } from '../../store/useCartStore';
import { getToken, getUser } from '../../services/session';
import { API_URL } from '../../utils/constants';

jest.mock('../../utils/api', () => ({
  __esModule: true,
  default: { post: jest.fn() }
}));

const mockApiPost = jest.requireMock<{ default: { post: jest.Mock } }>('../../utils/api').default.post;

jest.mock('sweetalert2', () => ({
  __esModule: true,
  default: { fire: jest.fn() }
}));

const mockSwalFire = jest.requireMock<{ default: { fire: jest.Mock } }>('sweetalert2').default.fire;

jest.mock('../../services/session', () => ({
  getToken: jest.fn(),
  getUser: jest.fn()
}));

const mockPush = jest.fn();
jest.mock('next/router', () => ({
  useRouter: () => ({ push: mockPush })
}));

jest.mock('../../utils/logger', () => ({
  logger: {
    log: jest.fn(),
    warn: jest.fn(),
    error: jest.fn(),
    debug: jest.fn(),
  }
}));

const mockLogger = jest.requireMock<{ logger: { error: jest.Mock; debug: jest.Mock } }>('../../utils/logger').logger;

describe('Carrito Page', () => {
  beforeEach(() => {
    useCartStore.getState().clearCart();
    jest.clearAllMocks();
    (getToken as jest.Mock).mockReturnValue('valid-token');
    (getUser as jest.Mock).mockReturnValue({ id: 7, nombre: 'Test', apellidos: 'User', email: 'test@example.com' });
    mockApiPost.mockResolvedValue({ data: {} });
    mockSwalFire.mockResolvedValue({ isConfirmed: false });
    mockPush.mockResolvedValue(true);
  });

  it('debe mostrar mensaje cuando el carrito está vacío', () => {
    const { getByText } = render(<Carrito />);
    expect(getByText(/No hay productos en el carrito/i)).toBeInTheDocument();
  });

  it('debe mostrar los productos del carrito', () => {
    const mockProduct = {
      id: 1,
      titulo: 'Curso Test',
      precio: 100,
      quantity: 1
    };

    useCartStore.getState().addToCart(mockProduct);

    const { getByText, getAllByText } = render(<Carrito />);
    expect(getByText(/Curso Test/i)).toBeInTheDocument();
    const elementos100 = getAllByText(/100/);
    expect(elementos100.length).toBeGreaterThan(0);
  });

  it('debe calcular el total correctamente', () => {
    const productos = [
      { id: 1, titulo: 'Curso 1', precio: 100, quantity: 1 },
      { id: 2, titulo: 'Curso 2', precio: 200, quantity: 2 },
    ];

    productos.forEach(p => useCartStore.getState().addToCart(p));
    // Simulamos quantity: 2 para el segundo producto
    const cart = useCartStore.getState().cart;
    cart[1].quantity = 2;
    useCartStore.setState({ cart, totalPrice: 100 + (200 * 2) });

    const { getByText } = render(<Carrito />);
    const totalEsperado = 100 + (200 * 2);
    const esperado = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR', useGrouping: true })
      .format(totalEsperado)
      .replace(/[\u00A0\u202F]/g, ' ');
    expect(getByText((content: string, node: Element | null) => {
      const t = (node?.textContent || '').replace(/[\u00A0\u202F]/g, ' ');
      return t === esperado;
    })).toBeInTheDocument();
  });

  it('debe llamar a Swal.fire cuando el usuario no está logueado al comprar', () => {
    (getToken as jest.Mock).mockReturnValue(null);
    const mockProduct = {
      id: 1,
      titulo: 'Curso Test',
      precio: 100,
      quantity: 1
    };
    useCartStore.getState().addToCart(mockProduct);

    const { getByRole } = render(<Carrito />);
    fireEvent.click(getByRole('button', { name: /Finalizar compra/i }));

    expect(mockSwalFire).toHaveBeenCalledWith({
      title: 'Debe tener iniciada sesión para comprar'
    });
    expect(mockPush).toHaveBeenCalledWith('/acceso');
    expect(mockApiPost).not.toHaveBeenCalled();
  });

  it('no compra si hay token pero no se puede identificar el usuario', () => {
    (getUser as jest.Mock).mockReturnValue(null);
    useCartStore.getState().addToCart({ id: 1, titulo: 'Curso Test', precio: 100, quantity: 1 });

    const { getByRole } = render(<Carrito />);
    fireEvent.click(getByRole('button', { name: /Finalizar compra/i }));

    expect(mockSwalFire).toHaveBeenCalledWith({
      title: 'Debe tener iniciada sesión para comprar'
    });
    expect(mockPush).toHaveBeenCalledWith('/acceso');
    expect(mockApiPost).not.toHaveBeenCalled();
  });

  it('no elimina el producto hasta confirmar la baja (F2.12)', async () => {
    const mockProduct = {
      id: 1,
      titulo: 'Curso Test',
      precio: 100,
      quantity: 1
    };
    useCartStore.getState().addToCart(mockProduct);
    mockSwalFire.mockResolvedValue({ isConfirmed: true });

    const { getByRole } = render(<Carrito />);
    const borrarButton = getByRole('button', { name: /Quitar del carrito Curso Test/i });

    fireEvent.click(borrarButton);
    expect(useCartStore.getState().cart).toHaveLength(1);

    await waitFor(() => {
      expect(useCartStore.getState().cart).toHaveLength(0);
    });
  });

  it('cancelar la baja deja el producto en el carrito (F2.12)', async () => {
    const mockProduct = {
      id: 2,
      titulo: 'Curso Cancel',
      precio: 50,
      quantity: 1
    };
    useCartStore.getState().addToCart(mockProduct);
    mockSwalFire.mockResolvedValue({ isConfirmed: false });

    const { getByRole } = render(<Carrito />);
    fireEvent.click(getByRole('button', { name: /Quitar del carrito Curso Cancel/i }));

    await waitFor(() => {
      expect(mockSwalFire).toHaveBeenCalledWith(expect.objectContaining({ showCancelButton: true }));
    });
    expect(useCartStore.getState().cart).toHaveLength(1);
  });

  it('debe mostrar el botón de comprar cuando hay productos', () => {
    useCartStore.getState().addToCart({ id: 1, titulo: 'Curso Test', precio: 100, quantity: 1 });

    const { getByRole } = render(<Carrito />);
    expect(getByRole('button', { name: /Finalizar compra/i })).toBeInTheDocument();
  });

  it('no compra si el usuario cancela la confirmación', async () => {
    useCartStore.getState().addToCart({ id: 1, titulo: 'Curso Test', precio: 100, quantity: 1 });

    const { getByRole } = render(<Carrito />);
    fireEvent.click(getByRole('button', { name: /Finalizar compra/i }));

    await waitFor(() => {
      expect(mockSwalFire).toHaveBeenCalledWith(expect.objectContaining({ showCancelButton: true }));
    });
    expect(mockApiPost).not.toHaveBeenCalled();
    expect(useCartStore.getState().cart).toHaveLength(1);
  });

  it('registra la compra en el backend, vacía el carrito y navega a mis cursos', async () => {
    mockSwalFire
      .mockResolvedValueOnce({ isConfirmed: true })
      .mockResolvedValueOnce({});
    useCartStore.getState().addToCart({ id: 1, titulo: 'Curso React', precio: 100, quantity: 1 });
    useCartStore.getState().addToCart({ id: 2, titulo: 'Curso Angular', precio: 50, quantity: 1 });

    const { getByRole } = render(<Carrito />);
    fireEvent.click(getByRole('button', { name: /Finalizar compra/i }));

    await waitFor(() => {
      expect(mockApiPost).toHaveBeenCalledWith(
        '/usuarios/7/misCursosComprados',
        `${API_URL}/cursos/1\n${API_URL}/cursos/2`,
        { headers: { 'Content-Type': 'text/uri-list' } }
      );
    });
    await waitFor(() => {
      expect(useCartStore.getState().cart).toHaveLength(0);
    });
    expect(mockPush).toHaveBeenCalledWith('/mis-cursos');
    expect(mockSwalFire).toHaveBeenLastCalledWith('Compra', 'Procesada la compra correctamente');
  });

  it('envía una sola URI por curso aunque tenga quantity mayor que uno', async () => {
    mockSwalFire.mockResolvedValueOnce({ isConfirmed: true }).mockResolvedValueOnce({});
    useCartStore.getState().addToCart({ id: 1, titulo: 'Curso React', precio: 100, quantity: 1 });
    useCartStore.getState().addToCart({ id: 1, titulo: 'Curso React', precio: 100, quantity: 1 });

    const { getByRole } = render(<Carrito />);
    fireEvent.click(getByRole('button', { name: /Finalizar compra/i }));

    await waitFor(() => {
      expect(mockApiPost).toHaveBeenCalledWith(
        '/usuarios/7/misCursosComprados',
        `${API_URL}/cursos/1`,
        { headers: { 'Content-Type': 'text/uri-list' } }
      );
    });
  });

  it('si falla el backend conserva el carrito, no navega y muestra error', async () => {
    mockSwalFire.mockResolvedValueOnce({ isConfirmed: true }).mockResolvedValueOnce({});
    mockApiPost.mockRejectedValue(new Error('500'));
    useCartStore.getState().addToCart({ id: 1, titulo: 'Curso React', precio: 100, quantity: 1 });

    const { getByRole } = render(<Carrito />);
    const button = getByRole('button', { name: /Finalizar compra/i });
    fireEvent.click(button);

    await waitFor(() => {
      expect(mockSwalFire).toHaveBeenLastCalledWith('Compra', 'No se ha podido procesar la compra', 'error');
    });
    expect(useCartStore.getState().cart).toHaveLength(1);
    expect(mockPush).not.toHaveBeenCalled();
    await waitFor(() => {
      expect(button).not.toBeDisabled();
    });
  });

  it('deshabilita el botón mientras la compra está en curso', async () => {
    let resolver: (value: unknown) => void = () => undefined;
    const pending = new Promise((resolve) => {
      resolver = resolve;
    });
    mockSwalFire.mockResolvedValueOnce({ isConfirmed: true }).mockResolvedValueOnce({});
    mockApiPost.mockReturnValue(pending);
    useCartStore.getState().addToCart({ id: 1, titulo: 'Curso React', precio: 100, quantity: 1 });

    const { getByRole } = render(<Carrito />);
    const button = getByRole('button', { name: /Finalizar compra/i });
    fireEvent.click(button);

    await waitFor(() => {
      expect(mockApiPost).toHaveBeenCalledTimes(1);
    });
    expect(button).toBeDisabled();
    fireEvent.click(button);
    expect(mockApiPost).toHaveBeenCalledTimes(1);

    await act(async () => {
      resolver({ data: {} });
      await pending;
    });
  });

  it('debe manejar errores durante la compra', async () => {
    mockSwalFire.mockRejectedValue(new Error('Swal error'));
    useCartStore.getState().addToCart({ id: 1, titulo: 'Curso Test', precio: 100, quantity: 1 });

    const { getByRole } = render(<Carrito />);
    fireEvent.click(getByRole('button', { name: /Finalizar compra/i }));

    await waitFor(() => {
      expect(mockSwalFire).toHaveBeenCalledWith(expect.objectContaining({ showCancelButton: true }));
      expect(mockLogger.error).toHaveBeenCalledWith('Error en compra:', expect.any(Error));
    });
    expect(mockApiPost).not.toHaveBeenCalled();
  });
});
