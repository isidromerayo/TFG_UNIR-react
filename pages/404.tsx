import { NextPage } from "next"
import Image from "next/image"
import Link from "next/link"

const Custom404: NextPage = () => {
  return (
    <div className="container pagina-datos">
      <h1>Página no encontrada…</h1>

      <div className="col-lg-5 order-1 order-lg-2 hero-img">
        <Image src="/assets/img/hero-img.svg" width={500} height={500} className="img-fluid mb-3 mb-lg-0" alt="" priority />
      </div>
      {/* F2.9 (M7): sin <pre> para mensajes y con acción de retorno */}
      <p className="sin-resultados">Error 404 — la página solicitada no existe.</p>
      <p>
        <Link href="/">Volver al inicio</Link>
      </p>
    </div>
  )
}

export default Custom404