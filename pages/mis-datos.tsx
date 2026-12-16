import { useState, useEffect } from 'react'
import Link from 'next/link'
import { NextPage } from 'next'
import { getToken, getUser } from '../services'
import { Usuario, NextRequestResponse } from '../types'

const MisDatos: NextPage = () => {

  const [usuario, setUsuario] = useState<Usuario | null>(null)

  useEffect(() => {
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


export function getServerSideProps({ res }: NextRequestResponse) {
  const token = getToken();
  if (!token) {
    res.writeHead(307, { Location: "/acceso" });
    res.end();
  }
  return { props: {} };

}

export default MisDatos