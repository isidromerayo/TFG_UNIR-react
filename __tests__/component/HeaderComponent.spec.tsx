import "@testing-library/jest-dom";
import { renderToString } from "react-dom/server";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import HeaderComponent from "../../components/HeaderComponent";
import { getToken } from "../../services";

const mockPush = jest.fn();

jest.mock("next/router", () => require("../support/mocks").mockNextRouter(() => ({ push: mockPush })));
jest.mock("next/link", () => require("../support/mocks").mockNextLink());
jest.mock("next/image", () => require("../support/mocks").mockNextImage());
jest.mock("../../utils/logger", () => require("../support/mocks").mockLogger());
jest.mock("../../utils/api", () => require("../support/mocks").mockApi());
jest.mock("../../services", () => require("../support/mocks").mockServices());
jest.mock("sweetalert2", () => require("../support/mocks").mockSwal());

jest.mock("../../components/MenuCategoriaComponent", () => {
  return ({ data }: any) => (
    <>
      {Array.isArray(data)
        ? data.map((c: any) => <li key={c.id}>{c.nombre}</li>)
        : null}
    </>
  );
});

describe("HeaderComponent", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockPush.mockClear();
  });

  it("debe renderizar el header tras cargar categorías", async () => {
    const api = (await import("../../utils/api")).default as any;
    api.get.mockResolvedValue({
      data: {
        _embedded: {
          categorias: [
            { id: 1, nombre: "Programación" },
            { id: 2, nombre: "Diseño" },
          ],
        },
      },
    });

    const services = (await import("../../services")) as any;
    services.getToken.mockReturnValue("token");

    render(<HeaderComponent />);

    // F1.10: el header se renderiza siempre; solo el menú dinámico está cargando
    expect(screen.getByText(/Home/i)).toBeInTheDocument();
    expect(screen.getByRole("status")).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("Cargando…");

    await waitFor(() => {
      expect(screen.getByText("Programación")).toBeInTheDocument();
    });

    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    expect(screen.getByAltText("Logo React")).toBeInTheDocument();
    expect(screen.getByAltText("Logo UNIR")).toBeInTheDocument();
    expect(screen.getByText(/TFG - FFJ: AEP/i)).toBeInTheDocument();

    expect(screen.getByText("Diseño")).toBeInTheDocument();
  });

  it("no lee la sesión durante el render: SSR y primer render coinciden (F1.8)", async () => {
    const services = (await import("../../services")) as any;
    services.getToken.mockReturnValue("token");

    const api = (await import("../../utils/api")).default as any;
    api.get.mockReturnValue(new Promise<never>(() => undefined));

    // Markup del servidor: menú público aunque exista token en localStorage
    // (getToken solo se consume en un efecto, nunca en el render).
    const ssr = renderToString(<HeaderComponent />);
    expect(ssr).toContain("Registro");
    expect(ssr).not.toContain("Privado");

    // Cliente: tras montar, el menú privado aparece (fin del hydration mismatch).
    render(<HeaderComponent />);
    await waitFor(() => {
      expect(screen.getByText(/Privado/i)).toBeInTheDocument();
    });
  });

  it("debe mostrar Registro/Acceso cuando getToken devuelve null", async () => {
    const api = (await import("../../utils/api")).default as any;
    api.get.mockResolvedValue({ data: { _embedded: { categorias: [] } } });

    const services = (await import("../../services")) as any;
    services.getToken.mockReturnValue(null);

    render(<HeaderComponent />);

    await waitFor(() => {
      expect(screen.getByText("Registro")).toBeInTheDocument();
      expect(screen.getByText("Acceso")).toBeInTheDocument();
    });
  });

  it("no debe mostrar el menú Privado cuando getToken devuelve cadena vacía", async () => {
    const api = (await import("../../utils/api")).default as any;
    api.get.mockResolvedValue({ data: { _embedded: { categorias: [] } } });

    (getToken as jest.Mock).mockReturnValue("");

    render(<HeaderComponent />);

    await waitFor(() => {
      expect(screen.getByText("Registro")).toBeInTheDocument();
      expect(screen.getByText("Acceso")).toBeInTheDocument();
    });

    expect(screen.queryByText(/Privado/i)).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Desconectar/i })).not.toBeInTheDocument();
  });

  it("debe ejecutar logout y navegar a / al clicar desconectar", async () => {
    const api = (await import("../../utils/api")).default as any;
    api.get.mockResolvedValue({ data: { _embedded: { categorias: [] } } });

    const services = (await import("../../services")) as any;
    services.getToken.mockReturnValue("token");

    render(<HeaderComponent />);

    await waitFor(() => {
      expect(screen.getByText(/Privado/i)).toBeInTheDocument();
    });

    const Swal = (await import("sweetalert2")).default as any;
    Swal.fire.mockImplementation((opts: any) =>
      Promise.resolve(
        typeof opts === "object" && opts.showCancelButton ? { isConfirmed: true } : undefined
      )
    );

    // F2.9 (M7): logout es un <button>, no un enlace
    fireEvent.click(screen.getByRole("button", { name: /Desconectar/i }));

    // F2.9: la confirmación precede a la limpieza de sesión
    await waitFor(() => {
      expect(Swal.fire).toHaveBeenCalledWith(
        expect.objectContaining({ showCancelButton: true })
      );
    });
    await waitFor(() => {
      expect(services.removeToken).toHaveBeenCalledTimes(1);
      expect(services.removeUser).toHaveBeenCalledTimes(1);
    });
    expect(Swal.fire).toHaveBeenCalledWith("Acceso", "Cierre de sesión correcta");

    // Y que la navegación la hace el router (SPA)
    expect(mockPush).toHaveBeenCalledWith("/");
  });

  it("cancelar la confirmación no cierra la sesión (F2.9)", async () => {
    const api = (await import("../../utils/api")).default as any;
    api.get.mockResolvedValue({ data: { _embedded: { categorias: [] } } });
    const services = (await import("../../services")) as any;
    services.getToken.mockReturnValue("token");
    const Swal = (await import("sweetalert2")).default as any;
    Swal.fire.mockResolvedValue({ isConfirmed: false });

    render(<HeaderComponent />);
    await waitFor(() => {
      expect(screen.getByRole("button", { name: /Desconectar/i })).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole("button", { name: /Desconectar/i }));

    await waitFor(() => expect(Swal.fire).toHaveBeenCalled());
    expect(services.removeToken).not.toHaveBeenCalled();
    expect(mockPush).not.toHaveBeenCalled();
  });

  it("la hamburguesa es un botón que alterna aria-expanded (F2.1)", async () => {
    const api = (await import("../../utils/api")).default as any;
    api.get.mockResolvedValue({ data: { _embedded: { categorias: [] } } });
    const services = (await import("../../services")) as any;
    services.getToken.mockReturnValue(null);

    render(<HeaderComponent />);

    const toggle = screen.getByRole("button", { name: "Abrir menú" });
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    expect(toggle.getAttribute("aria-controls")).toBe("navbar");
    expect(document.body.classList.contains("mobile-nav-active")).toBe(false);

    fireEvent.click(toggle);
    expect(toggle.getAttribute("aria-expanded")).toBe("true");
    expect(document.body.classList.contains("mobile-nav-active")).toBe(true);

    fireEvent.click(toggle);
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    expect(document.body.classList.contains("mobile-nav-active")).toBe(false);
  });

  it("el enlace del carrito tiene nombre accesible Carrito (F2.3)", async () => {
    const api = (await import("../../utils/api")).default as any;
    api.get.mockResolvedValue({ data: { _embedded: { categorias: [] } } });
    const services = (await import("../../services")) as any;
    services.getToken.mockReturnValue(null);

    const { container } = render(<HeaderComponent />);

    const enlace = container.querySelector("[data-cy='carrito-link']") as HTMLElement;
    expect(enlace).toBeTruthy();
    expect(enlace.textContent).toContain("Carrito");
    const icono = enlace.querySelector("i.bi-cart4") as HTMLElement;
    expect(icono.getAttribute("aria-hidden")).toBe("true");
    expect(icono.textContent).toBe("");
    expect(container.innerHTML).not.toContain("carito");
  });

  it("el logo del header no es un h1 (F2.2)", async () => {
    const api = (await import("../../utils/api")).default as any;
    api.get.mockResolvedValue({ data: { _embedded: { categorias: [] } } });
    const services = (await import("../../services")) as any;
    services.getToken.mockReturnValue(null);

    const { container } = render(<HeaderComponent />);

    expect(container.querySelector("header h1")).toBeNull();
    expect(container.querySelector(".logo .logo-text")?.textContent).toBe("TFG - FFJ: AEP");
  });

  it("debe hacer warn y dejar categorías vacías si la respuesta no trae un array", async () => {
    const api = (await import("../../utils/api")).default as any;
    api.get.mockResolvedValue({ data: { _embedded: { categorias: null } } });

    const services = (await import("../../services")) as any;
    services.getToken.mockReturnValue(null);

    const { logger } = (await import("../../utils/logger")) as any;

    render(<HeaderComponent />);

    await waitFor(() => {
      expect(screen.getByText(/Home/i)).toBeInTheDocument();
    });

    expect(logger.warn).toHaveBeenCalled();
  });

  it("debe registrar el error si falla la confirmación de logout", async () => {
    const api = (await import("../../utils/api")).default as any;
    api.get.mockResolvedValue({ data: { _embedded: { categorias: [] } } });
    const services = (await import("../../services")) as any;
    services.getToken.mockReturnValue("token");
    const Swal = (await import("sweetalert2")).default as any;
    Swal.fire.mockRejectedValueOnce(new Error("fallo de confirmación"));
    const { logger } = (await import("../../utils/logger")) as any;

    render(<HeaderComponent />);
    await waitFor(() => {
      expect(screen.getByRole("button", { name: /Desconectar/i })).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole("button", { name: /Desconectar/i }));

    await waitFor(() => {
      expect(logger.error).toHaveBeenCalledWith("Error al cerrar sesión:", expect.any(Error));
    });
  });

  it("debe manejar error 404 mostrando mensaje de no se encontraron categorías", async () => {
    const api = (await import("../../utils/api")).default as any;
    api.get.mockRejectedValue({
      message: "not found",
      response: {
        status: 404,
        data: {},
      },
    });

    const services = (await import("../../services")) as any;
    services.getToken.mockReturnValue(null);

    const { logger } = (await import("../../utils/logger")) as any;

    render(<HeaderComponent />);

    await waitFor(() => {
      expect(screen.getByText(/Home/i)).toBeInTheDocument();
    });

    expect(logger.error).toHaveBeenCalledWith("No se encontraron categorías");
  });
});
