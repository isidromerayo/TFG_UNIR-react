import { API_URL } from "../../utils";
import { useEffect, useState } from "react";
import api from "../../utils/api";
import Link from "next/link";
import { Curso, NextPageContext, ApiError, CursoEmbedded } from '../../types';
import { logger } from '../../utils/logger';
import { formateaMoneda } from '../../utils/format';

function Busqueda({ query_string }: Readonly<{ query_string: string }>) {

    const [cursos, setCursos] = useState<Curso[] | undefined>();
    const [loading, setLoading] = useState<boolean>(true);
    // F6: el fallo de red se distingue de "sin resultados"
    const [error, setError] = useState<boolean>(false);

    useEffect(() => {
        const fetchData = async (query: string) => {
            try {
                const encodedQuery = encodeURIComponent(query);
                const response = await api.get<Partial<CursoEmbedded>>(`${API_URL}/cursos/search/findByTituloContaining?titulo=${encodedQuery}`);
                const cursosEncontrados = response.data._embedded?.cursos;
                setCursos(Array.isArray(cursosEncontrados) ? cursosEncontrados : []);
            } catch (error) {
                const apiError = error as ApiError;
                logger.error('Error al buscar cursos:', {
                    message: apiError.message,
                    status: apiError.response?.status
                });
                setCursos([]);
                setError(true);
            } finally {
                setLoading(false);
            }
        };
        void fetchData(query_string);
    }, [query_string]);

    return (
        <div className="container pagina-datos">
            {loading && (
                <output className="sin-resultados status-bloque">Cargando…</output>
            )}
            <h1>Búsqueda de nuestros cursos: <span className="destacar-palabra">{query_string}</span></h1>
            {!loading && error && (
                <div className="sin-resultados">
                    No se ha podido completar la búsqueda.
                    <p>
                        <Link href="/">Volver al inicio</Link>
                    </p>
                </div>
            )}
            {!loading && !error && (!cursos || cursos.length === 0) && (
                <div className="sin-resultados">
                    No hay resultados para el texto indicado, revise o refine la palabra de búsqueda…
                    <p>
                        <Link href="/">Volver al inicio</Link>
                    </p>
                </div>
            )}
            {/* iterar */}
            {cursos && cursos.length > 0 && (
                <div className="row gy-4">
                    {cursos.map((curso: Curso) => (
                        <div className="col-lg-4 col-md-6" key={curso.id}>
                            <section className="ui-card listado-categorias">
                                <h2>{curso.titulo}</h2>
                                <p className="description">{curso.descripcion}</p>
                                <p className="description ui-card-meta">
                                    {curso.valoracionMedia != null && (
                                        <span className="ui-chip ui-chip--rating"><i className="bi bi-star-fill" aria-hidden="true"></i> Valoración media: <b>{curso.valoracionMedia}/5</b></span>
                                    )}
                                    {curso.precio != null && (
                                        <span className="ui-chip ui-chip--price"><i className="bi bi-tag" aria-hidden="true"></i> precio: {formateaMoneda(curso.precio)}</span>
                                    )}
                                </p>
                                <Link href={`/curso/${curso.id}`} className="ui-link-arrow"><span>Detalle del curso</span><i className="bi bi-arrow-right" aria-hidden="true"></i></Link>
                            </section>
                        </div>
                    ))}
                </div>
            )}

        </div>
    );
}

export function getServerSideProps({ query }: NextPageContext) {
    const query_string = query.query;
    if (!query_string || typeof query_string !== 'string') {
        return { notFound: true };
    }
    return { props: { query_string } }
}

export default Busqueda