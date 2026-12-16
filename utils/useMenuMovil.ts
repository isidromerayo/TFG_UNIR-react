import { useEffect, useState } from 'react';
import type React from 'react';

export interface MenuMovil {
    navAbierto: boolean;
    subabierto: { [clave: string]: boolean };
    toggleNav: (event: React.MouseEvent<HTMLButtonElement>) => void;
    toggleSubmenu: (event: React.MouseEvent<HTMLAnchorElement>, clave: string) => void;
}

/**
 * Estado y manejadores del menú móvil y de los submenús (F2.1/F6).
 * El estado vive aquí y el panel se cierra al cambiar de ruta.
 */
export function useMenuMovil(asPath: string): MenuMovil {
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

    return { navAbierto, subabierto, toggleNav, toggleSubmenu };
}
