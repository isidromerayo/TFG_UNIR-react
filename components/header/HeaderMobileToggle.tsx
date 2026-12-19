interface HeaderMobileToggleProps {
    navAbierto: boolean;
    onToggle: (event: React.MouseEvent<HTMLButtonElement>) => void;
}

/** F2.1: toggles accesibles con aria-expanded; las clases del vendido se conservan. */
export default function HeaderMobileToggle({ navAbierto, onToggle }: HeaderMobileToggleProps) {
    return (
        <>
            <button type="button" className={`mobile-nav-toggle mobile-nav-show${navAbierto ? ' d-none' : ''}`}
                data-cy="mobile-nav-toggle" aria-controls="navbar" aria-expanded={navAbierto}
                aria-label={navAbierto ? 'Cerrar menú' : 'Abrir menú'} onClickCapture={onToggle}>
                <i className="bi bi-list" aria-hidden="true"></i>
            </button>
            <button type="button" className={`mobile-nav-toggle mobile-nav-hide${navAbierto ? '' : ' d-none'}`}
                data-cy="mobile-nav-close" aria-controls="navbar" aria-expanded={navAbierto}
                aria-label="Cerrar menú" onClickCapture={onToggle}>
                <i className="bi bi-x" aria-hidden="true"></i>
            </button>
        </>
    );
}
