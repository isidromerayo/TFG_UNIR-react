import { API_URL } from '../../utils'
import Link from 'next/link';
import { fetchFromServer } from '../../utils/serverFetch';
import { formateaFecha } from '../../utils/format';
import { Valoracion as ValoracionType, Curso, Usuario, NextPageContext } from '../../types';

interface ValoracionPageData {
  valoracion: ValoracionType;
  curso: Curso;
  alumno: Usuario;
}

function Valoracion({ data, error = false }: { readonly data?: ValoracionPageData | null, readonly error?: boolean }) {

  if (error || !data) {
    return (
      <div className="container pagina-datos">
        <h1>Opinión no disponible</h1>
        <p className="sin-resultados">No se ha podido cargar la opinión. <Link href="/">Volver al inicio</Link></p>
      </div>
    );
  }

  const { valoracion, curso, alumno } = data;

  return (

    <div className="container pagina-datos">
      <h1>Opinión</h1>
      <section className="detalle_opinion">
        <div className="datos-alumno">
          {alumno.nombre} {alumno.apellidos}
        </div>
        <div className="info-valoracion">
          Valoración <span className="valoracion-puntos">{valoracion.puntuacion}/5</span> / Fecha <span className="fecha">{formateaFecha(valoracion.fecha)}</span>
        </div>
        <div className="info-comentario">
          {valoracion.comentario}
        </div>
        <div className="info-curso">

          Curso de <Link href={`/curso/${curso.id}`} className="">
            <span className="">{curso.titulo}</span>
          </Link> actualizado <span className="">{formateaFecha(curso.fechaActualizacion)}</span> valoración media <span className="destacar-info">{curso.valoracionMedia}</span>,
          profesor/a <span>
            {curso.instructor ? (
              `${curso.instructor.nombre} ${curso.instructor.apellidos}`
            ) : 'Instructor no disponible'}
          </span>
        </div>
      </section>

    </div>
  );
}

export async function getServerSideProps({ query }: NextPageContext) {
  const id = query.id;

  // Only allow numeric ids (update pattern as needed for your data model)
  if (!id || !/^\d+$/.test(id)) {
    // Optionally handle error, e.g., redirect, show empty data, or error page
    return { notFound: true };
  }

  const sanitizedId = Number.parseInt(id, 10);

  const r1 = await fetchFromServer<ValoracionType>(`${API_URL}/valoraciones/${sanitizedId}`)
  const r2 = await fetchFromServer<Curso>(`${API_URL}/valoraciones/${sanitizedId}/curso`)
  const r3 = await fetchFromServer<Usuario>(`${API_URL}/valoraciones/${sanitizedId}/estudiante`)

  if (r1.notFound || r2.notFound || r3.notFound) {
    return { notFound: true };
  }

  // Fallo de red/5xx: props de error distinguibles del 404 (D4).
  if (r1.error || r2.error || r3.error) {
    return { props: { data: null, error: true } };
  }

  const data: ValoracionPageData = { valoracion: r1.data as ValoracionType, curso: r2.data as Curso, alumno: r3.data as Usuario }

  return { props: { data } }
}


export default Valoracion