import Link from "next/link";
import { HomePageData, Curso, Valoracion } from '../types';
import { formateaFecha } from '../utils/format';

export default function HomeComponent({data}: Readonly<{ data: HomePageData }>) {
    const { cursos_mas_valorados, valoraciones_cursos, cursos_actualizados } = data;

    return (
        <>
            <section className="featured-services portada-cards">
                <div className="container">

                    <div className="row gy-4 cursos-destacados">
                        <div>
                            <h2 className="ui-section-title">Cursos destacados</h2>
                        </div>
                        {cursos_mas_valorados.length === 0 && (
                            <div className="sin-resultados">Sin cursos destacados por ahora.</div>
                        )}
                        {
                            cursos_mas_valorados.map((datos: Curso) => (
                                <div className="col-lg-4 col-md-6 service-item d-flex" key={datos.id}>
                                    <div className="ui-card">
                                        <h3>{datos.titulo}</h3>
                                        <p className="description">{datos.descripcion}</p>
                                        <p className="description ui-card-meta">
                                            <span className="ui-chip ui-chip--rating"><i className="bi bi-star-fill" aria-hidden="true"></i> valoración media: <b>{datos.valoracionMedia}/5</b></span>
                                            <span className="ui-chip ui-chip--date"><i className="bi bi-calendar3" aria-hidden="true"></i> actualizado: {formateaFecha(datos.fechaActualizacion)}</span>
                                        </p>
                                        <Link href={`/curso/${datos.id}`} className="ui-link-arrow">
                                            <span>Ver detalle</span><i className="bi bi-arrow-right" aria-hidden="true"></i>
                                        </Link>
                                    </div>
                                </div>
                            ))
                        }

                    </div>

                </div>
            </section>

            <section className="featured-services portada-cards">
                <div className="container">

                    <div className="row gy-4 cursos-opiniones">
                        <div>
                            <h2 className="ui-section-title">Opiniones</h2>
                        </div>
                        {valoraciones_cursos.length === 0 && (
                            <div className="sin-resultados">Sin opiniones por ahora.</div>
                        )}
                        {
                            valoraciones_cursos.map((datos: Valoracion) => (
                                <div className="col-lg-4 col-md-6 service-item d-flex" key={datos.id}>
                                    <div className="ui-card">
                                        <p className="description ui-card-meta"><span className="ui-chip ui-chip--rating"><i className="bi bi-star-fill" aria-hidden="true"></i> Valoración: <b>{datos.puntuacion}/5</b></span></p>
                                        <p className="description">{datos.comentario}</p>
                                        <Link href={`/valoracion/${datos.id}`} className="ui-link-arrow">
                                            <span>Detalle</span><i className="bi bi-arrow-right" aria-hidden="true">
                                            </i></Link>
                                    </div>
                                </div>
                            ))
                        }

                    </div>
                </div>
            </section>

            <section className="featured-services portada-cards">
                <div className="container">

                    <div className="row gy-4 cursos-actualizaciones">
                        <div>
                            <h2 className="ui-section-title">Últimas actualizaciones</h2>
                        </div>
                        {cursos_actualizados.length === 0 && (
                            <div className="sin-resultados">Sin actualizaciones recientes.</div>
                        )}

                        {
                            cursos_actualizados.map((datos: Curso) => (
                                <div className="col-lg-4 col-md-6 service-item d-flex" key={datos.id}>
                                    <div className="ui-card">
                                        <p className="description ui-card-meta"><span className="ui-chip ui-chip--date"><i className="bi bi-calendar3" aria-hidden="true"></i> actualizado: {formateaFecha(datos.fechaActualizacion)}</span></p>
                                        <h3 className="title">{datos.titulo} </h3>
                                        <p className="description">{datos.descripcion}</p>
                                        <Link href={`/curso/${datos.id}`} className="ui-link-arrow">
                                            <span>Detalle</span><i className="bi bi-arrow-right" aria-hidden="true"></i>
                                        </Link>
                                    </div>
                                </div>
                            ))
                        }


                    </div>
                </div>
            </section>
        </>
    )
}
