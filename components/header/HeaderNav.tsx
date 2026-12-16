import Link from 'next/link';
import MenuCategoriaComponent from '../MenuCategoriaComponent';
import type { Categoria } from '../../types';

interface HeaderNavProps {
    pathname: string;
    categorias: Categoria[];
    loading: boolean;
    isLogin: boolean;
    subabierto: { [clave: string]: boolean };
    onSubmenuToggle: (event: React.MouseEvent<HTMLAnchorElement>, clave: string) => void;
    onLogout: () => void;
}

export default function HeaderNav({
    pathname, categorias, loading, isLogin, subabierto, onSubmenuToggle, onLogout
}: HeaderNavProps) {
    return (
        <nav id="navbar" className="navbar" aria-label="Navegación principal">
            <ul>
                <li><Link href="/" className={pathname === "/" ? "active" : undefined}>Home</Link></li>
                <li className="dropdown"><Link href="/categorias" className={pathname === "/categorias" ? "active" : undefined} onClickCapture={(e) => onSubmenuToggle(e, 'cat')}><span>Categorías</span><i className="bi bi-chevron-down dropdown-indicator" aria-hidden="true"></i></Link>
                    <ul className={subabierto.cat ? 'dropdown-active' : undefined}>
                        {loading ? (
                            <li><output className="status-bloque">Cargando…</output></li>
                        ) : (
                            <MenuCategoriaComponent data={categorias} />
                        )}
                        <li><Link href="/categorias">Ver todas</Link></li>
                    </ul>

                </li>
                {/* F2.3: texto accesible fuera del icono; sin title con errata */}
                <li><Link href="/carrito" data-cy="carrito-link" title="Carrito de la compra" className={pathname === "/carrito" ? "active" : undefined}><span>Carrito</span><i className="bi bi-cart4" aria-hidden="true"></i></Link></li>
                {isLogin && (
                    <li className="dropdown">
                        <Link href="/mis-datos" className={pathname === "/mis-datos" ? "active" : undefined} onClickCapture={(e) => onSubmenuToggle(e, 'priv')}>
                            <span><i className="bi bi-file-person iconos-menu" aria-hidden="true"></i> Privado</span>
                            <i className="bi bi-chevron-down dropdown-indicator" aria-hidden="true"></i></Link>
                        <ul className={subabierto.priv ? 'dropdown-active' : undefined}>
                            <li><Link href="/mis-datos">Mis datos</Link></li>
                            <li><Link href="/mis-cursos">Mis cursos</Link></li>
                            {/* F2.9 (M7): logout como botón con confirmación */}
                            <li><button type="button" className="logout-enlace" data-cy="logout" onClick={onLogout}>Desconectar</button></li>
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
    );
}
