import { useEffect, useState } from "react";
import { useRouter } from 'next/router';

import Swal from 'sweetalert2';
import { removeToken, getToken, removeUser } from '../services'

import { useMenuCategorias } from '../utils/useMenuCategorias';
import { useMenuMovil } from '../utils/useMenuMovil';
import { logger } from '../utils/logger';
import HeaderBrand from './header/HeaderBrand';
import HeaderMobileToggle from './header/HeaderMobileToggle';
import HeaderNav from './header/HeaderNav';

export default function HeaderComponent() {
    const { push, asPath, pathname } = useRouter();
    // F1.10/F6: carga de categorías y estado del menú móvil/submenús en hooks.
    const { categorias, loading } = useMenuCategorias();
    const { navAbierto, subabierto, toggleNav, toggleSubmenu } = useMenuMovil(asPath);

    // D5: nada de localStorage durante el render (hydration mismatch SSR/cliente).
    // El estado de sesión se sincroniza tras montar y en cada cambio de ruta.
    const [isLogin, setIsLogin] = useState<boolean>(false);

    useEffect(() => {
        setIsLogin(!!getToken());
    }, [asPath]);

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
                <HeaderBrand />
                <HeaderMobileToggle navAbierto={navAbierto} onToggle={toggleNav} />
                <HeaderNav pathname={pathname} categorias={categorias} loading={loading}
                    isLogin={isLogin} subabierto={subabierto}
                    onSubmenuToggle={toggleSubmenu} onLogout={logout} />
            </div>
        </header>
    )
}
