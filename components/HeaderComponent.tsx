import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from 'next/router';

import Swal from 'sweetalert2';
import { removeToken, getToken, removeUser } from '../services'

import api from '../utils/api';
import MenuCategoriaComponent from "./MenuCategoriaComponent";
import Image from 'next/image';
import { Categoria, ApiError } from '../types';
import { logger } from '../utils/logger';

export default function HeaderComponent() {
    const { push, asPath, pathname } = useRouter();

    const [data, setData] = useState<Categoria[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    // D5: nada de localStorage durante el render (hydration mismatch SSR/cliente).
    // El estado de sesión se sincroniza tras montar y en cada cambio de ruta.
    const [isLogin, setIsLogin] = useState<boolean>(false);
    // F2.1 (design D2): el estado del menú móvil vive en el componente.
    const [navAbierto, setNavAbierto] = useState<boolean>(false);

    // F6: los submenus del drawer movil eran inalcanzables (el JS vendido se
    // binda en DOMContentLoaded, antes de que React monte el navbar, y la
    // capa propia solo compensaba :focus-within >=1280px). El componente es
    // dueno del estado; onClickCapture + preventDefault corta la navegacion
    // del enlace padre (Next Link ignora eventos ya previnidos).
    const [subabierto, setSubabierto] = useState<{ [clave: string]: boolean }>({});

    function toggleSubmenu(event: React.MouseEvent<HTMLAnchorElement>, clave: string) {
        if (!window.matchMedia('(max-width: 1279px)').matches) {
            return; // escritorio: hover/focus-within CSS
        }
        event.preventDefault();
        event.stopPropagation();
        setSubabierto((prev) => ({ ...prev, [clave]: !prev[clave] }));
    }

    useEffect(() => {
        setIsLogin(!!getToken());
    }, [asPath]);

    // En SPA el vendor (assets/js/main.js) puede no llegar a bindar sobre el
    // botón (se binda en DOMContentLoaded, antes del montaje) o bindarse antes;
    // stopImmediatePropagation garantiza un único dueño del toggle.
    function toggleNav(event: React.MouseEvent<HTMLButtonElement>) {
        event.preventDefault();
        event.stopPropagation();
        const activo = document.body.classList.toggle('mobile-nav-active');
        setNavAbierto(activo);
    }

    // Al cambiar de ruta, el panel móvil debe quedar cerrado.
    useEffect(() => {
        document.body.classList.remove('mobile-nav-active');
        setNavAbierto(false);
        setSubabierto({});
    }, [asPath]);

    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                const response = await api.get('categorias', {
                    params: {
                        sort: 'nombre',
                        size: 5
                    },
                    headers: {
                        'Accept': 'application/json, application/hal+json',
                        'Content-Type': 'application/json'
                    }
                });

                // Check if we have a valid response with categories
                const categories = response.data?._embedded?.categorias;
                if (Array.isArray(categories)) {
                    setData(categories);
                } else {
                    logger.warn('No categories found in response:', response.data);
                    setData([]);
                }
            } catch (error) {
                const apiError = error as ApiError;
                logger.error('Failed to fetch categories:', {
                    message: apiError.message,
                    status: apiError.response?.status,
                    data: apiError.response?.data
                });
                setData([]);
                // Show error message to user
                const errorMessage = apiError.response?.status === 404
                    ? 'No se encontraron categorías'
                    : 'Error al cargar las categorías. Por favor, inténtelo de nuevo más tarde.';
                logger.error(errorMessage);
            } finally {
                setLoading(false);
            }
        };

        void fetchData();

        // Cleanup function
        return () => {
            setData([]);
            setLoading(false);
        };
    }, [])

    // F2.9 (M7): cerrar sesión requiere confirmación explícita.
    function logout() {
        Swal.fire({
            title: '¿Cerrar sesión?',
            showCancelButton: true,
            confirmButtonText: 'Cerrar sesión',
            cancelButtonText: 'Cancelar'
        }).then((result) => {
            if (!result.isConfirmed) {
                return;
            }
            removeToken()
            removeUser()
            setIsLogin(false)
            Swal.fire('Acceso', 'Cierre de sesión correcta');
            void push('/')
        }).catch((error) => {
            logger.error('Error al cerrar sesión:', error)
        });
    }

    return (
            <header id="header" className="header d-flex align-items-center fixed-top color-react-azulclaro">
                <div className="container-fluid container-xl d-flex align-items-center justify-content-between">

                    <Link href="/" className="logo d-flex align-items-center fix-home-menu">
                        <Image src="/react.svg" alt="Logo React" className="unir-logo" width={40} height={40} priority />
                        <Image src="/assets/img/Unir_2021_logo.svg" alt="Logo UNIR" className="unir-logo" width={100} height={40} priority />
                        {/* F2.2: el logo no compite con el encabezado principal de la página */}
                        <span className="logo-text">TFG - FFJ: AEP</span>
                    </Link>

                    {/* F2.1: toggle accesible con aria-expanded; las clases del
                        vendido se conservan (posicionamiento y visibilidad) */}
                    <button type="button" className={`mobile-nav-toggle mobile-nav-show${navAbierto ? ' d-none' : ''}`}
                        data-cy="mobile-nav-toggle" aria-controls="navbar" aria-expanded={navAbierto}
                        aria-label={navAbierto ? 'Cerrar menú' : 'Abrir menú'} onClick={toggleNav}>
                        <i className="bi bi-list" aria-hidden="true"></i>
                    </button>
                    <button type="button" className={`mobile-nav-toggle mobile-nav-hide${navAbierto ? '' : ' d-none'}`}
                        data-cy="mobile-nav-close" aria-controls="navbar" aria-expanded={navAbierto}
                        aria-label="Cerrar menú" onClick={toggleNav}>
                        <i className="bi bi-x" aria-hidden="true"></i>
                    </button>
                    <nav id="navbar" className="navbar" aria-label="Navegación principal">
                        <ul>
                            <li><Link href="/" className={pathname === "/" ? "active" : undefined}>Home</Link></li>
                            <li className="dropdown"><Link href="/categorias" className={pathname === "/categorias" ? "active" : undefined} onClickCapture={(e) => toggleSubmenu(e, 'cat')}><span>Categorías</span><i className="bi bi-chevron-down dropdown-indicator" aria-hidden="true"></i></Link>
                                <ul className={subabierto.cat ? 'dropdown-active' : undefined}>
                                    {loading ? (
                                        <li><output className="status-bloque">Cargando…</output></li>
                                    ) : (
                                        <MenuCategoriaComponent data={data} />
                                    )}
                                    <li><Link href="/categorias">Ver todas</Link></li>
                                </ul>

                            </li>
                            {/* F2.3: texto accesible fuera del icono; sin title con errata */}
                            <li><Link href="/carrito" data-cy="carrito-link" title="Carrito de la compra" className={pathname === "/carrito" ? "active" : undefined}><span>Carrito</span><i className="bi bi-cart4" aria-hidden="true"></i></Link></li>
                            {isLogin && (
                                <li className="dropdown">
                                    <Link href="/mis-datos" className={pathname === "/mis-datos" ? "active" : undefined} onClickCapture={(e) => toggleSubmenu(e, 'priv')}>
                                        <span><i className="bi bi-file-person iconos-menu" aria-hidden="true"></i> Privado</span>
                                        <i className="bi bi-chevron-down dropdown-indicator" aria-hidden="true"></i></Link>
                                    <ul className={subabierto.priv ? 'dropdown-active' : undefined}>
                                        <li><Link href="/mis-datos">Mis datos</Link></li>
                                        <li><Link href="/mis-cursos">Mis cursos</Link></li>
                                        {/* F2.9 (M7): logout como botón con confirmación */}
                                        <li><button type="button" className="logout-enlace" data-cy="logout" onClick={logout}>Desconectar</button></li>
                                    </ul>
                                </li>
                            )}
                            {!isLogin && (
                                <>
                                    <li><Link href="/registro" className={pathname === "/registro" ? "active" : undefined}>Registro</Link></li>
                                    <li><Link href="/acceso" className={`get-a-quote${pathname === "/acceso" ? " active" : ""}`}>Acceso</Link></li>
                                </>
                            )}

                        </ul>
                    </nav>
                </div>
            </header>
    )
}
