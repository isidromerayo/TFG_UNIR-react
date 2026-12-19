import Link from 'next/link'
import { useRouter } from 'next/router'
import { useState, useEffect } from 'react'
import { API_URL } from '../../utils'
import api from '../../utils/api'
import { fetchFromServer } from '../../utils/serverFetch'
import { Categoria as CategoriaType, Curso, NextPageContext, ApiError, CursoEmbedded } from '../../types'
import { logger } from '../../utils/logger'
import { formateaMoneda } from '../../utils/format'

function Categoria({ data, error = false }: Readonly<{ data?: CategoriaType | null, error?: boolean }>) {

  const router = useRouter()
  const [cursos, setCursos] = useState<Curso[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  // F6: el fallo de red no debe presentarse como "Sin cursos en esta categoría"
  const [errorCursos, setErrorCursos] = useState<boolean>(false)

  useEffect(() => {
    if (!data) {
      setLoading(false)
      return
    }
    const fetchData = async (categoria_id: number) => {
      try {
        const response = await api.get<Partial<CursoEmbedded>>(`${API_URL}/categorias/${categoria_id}/cursos`)
        const cursosDeCategoria = response.data._embedded?.cursos
        setCursos(Array.isArray(cursosDeCategoria) ? cursosDeCategoria : [])
      } catch (error) {
        const apiError = error as ApiError
        logger.error('Error al cargar los cursos de la categoría:', {
          message: apiError.message,
          status: apiError.response?.status
        })
        setCursos([])
        setErrorCursos(true)
      } finally {
        setLoading(false)
      }
    }
    void fetchData(data.id)
  }, [data, router.isReady])

  if (error || !data) {
    return (
      <div className="container pagina-datos">
        <h1>Categoría no disponible</h1>
        <p className="sin-resultados">No se ha podido cargar la categoría. <Link href="/categorias">Volver a categorías</Link></p>
      </div>
    )
  }

  return (

    <div className="container pagina-datos">
      {loading && (
        <output className="sin-resultados status-bloque">Cargando…</output>
      )}
      <h1 className="ui-section-title">Categoría <span className="destacar-palabra"> {data.nombre}</span></h1>
      <div>
        {!loading && errorCursos && (
          <output className="sin-resultados status-bloque">No se han podido cargar los cursos de la categoría.</output>
        )}
        {!loading && !errorCursos && cursos.length === 0 && (
          <div className="sin-resultados">Sin cursos en esta categoría</div>
        )}

        <div className="row gy-4">
          {cursos.map(curso => (
            <div className="col-lg-4 col-md-6" key={curso.id}>
              <section className="ui-card listado-categorias">
                <h2>{curso.titulo}</h2>
                {curso.descripcion && <p className="description">{curso.descripcion}</p>}
                <p className="description ui-card-meta">
                  {curso.valoracionMedia != null && (
                    <span className="ui-chip ui-chip--rating"><i className="bi bi-star-fill" aria-hidden="true"></i> Valoración media: <b>{curso.valoracionMedia}/5</b></span>
                  )}
                  {curso.precio != null && (
                    <span className="ui-chip ui-chip--price"><i className="bi bi-tag" aria-hidden="true"></i> precio: {formateaMoneda(curso.precio)}</span>
                  )}
                </p>
                <Link href={`/curso/${curso.id}`} className="ui-link-arrow"><span>Detalle del curso</span><i
                  className="bi bi-arrow-right" aria-hidden="true"></i></Link>
              </section>
            </div>
          ))}
        </div>
      </div>

    </div>
  )
}

// This gets called on every request
export async function getServerSideProps({ query }: NextPageContext) {
  const categoria_id = query.id ? Number.parseInt(query.id, 10) : Number.NaN;
  if (!query.id || Number.isNaN(categoria_id)) {
    return { notFound: true };
  }
  const { data, notFound, error } = await fetchFromServer<CategoriaType>(`${API_URL}/categorias/${categoria_id}`)
  if (notFound) {
    return { notFound: true };
  }
  // Fallo de red/5xx: props de error distinguibles del 404 (D4).
  if (error || !data) {
    return { props: { data: null, error: true } };
  }

  // Pass data to the page via props
  return { props: { data } }
}


export default Categoria