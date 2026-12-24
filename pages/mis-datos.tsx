import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/router'
import { NextPage } from 'next'
import { getToken, getUser } from '../services'
import { Usuario } from '../types'

const MisDatos: NextPage = () => {
  const router = useRouter()
  const [usuario, setUsuario] = useState<Usuario | null>(null)

  useEffect(() => {
    if (!getToken()) {
      void router.push('/acceso')
      return
    }
    setUsuario(getUser())
  }, [])

  return (
    <>
      {usuario ?
        <div className="pagina-datos container">
          <h1>Mis datos</h1>
          <section className="detalle-curso card">
            <div className="perfil-datos">Nombre y apellidos</div>
            <div>{usuario.fullname}</div>
            <div className="perfil-datos">Correo electrónico</div>
            <div>{usuario.username}</div>
          </section>
        </div>
        : <div className="pagina-datos container">
          <h1>Mis datos</h1>
          <section className="detalle-curso card">
            <p>No has iniciado sesión.</p>
            <Link href="/acceso">Accede a tu cuenta para ver tus datos</Link>
          </section>
        </div>}
    </>
  )
}


export default MisDatos