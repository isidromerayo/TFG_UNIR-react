export default function FooterComponent() {
    return (
        <footer id="footer" className="footer">

        <div className="container">

          <div className="container mt-4">
            <div className="copyright">
              &copy; Copyright <strong><span>UNIR TFG - Frameworks frontend JavaScript: Análisis y estudio
                práctico</span></strong>. Todos los derechos reservados
            </div>
            <div className="footer-meta">
              <div className="credits">
                Designed by <a href="https://bootstrapmade.com/">BootstrapMade</a>
              </div>
              <p className="app-version">Versión v{process.env.NEXT_PUBLIC_APP_VERSION ?? '0.0.0'}</p>
            </div>
          </div>
        </div>

      </footer>
    )
}