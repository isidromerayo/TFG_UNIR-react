import type { Curso } from '../../types';
import { formateaMoneda, formateaFecha } from '../../utils/format';

interface DetalleCursoProps {
  curso: Curso;
  onComprar: () => void;
}

export default function DetalleCurso({ curso, onComprar }: DetalleCursoProps) {
  return (
    <>
      <h1 className="ui-section-title">{curso.titulo}</h1>
      <section className="detalle-curso">
        <p className="detalle-descripcion">{curso.descripcion}</p>
        <div className="detalle-meta">
          <span className="ui-chip ui-chip--rating"><i className="bi bi-star-fill" aria-hidden="true"></i> Valoración: <b>{curso.valoracionMedia}/5</b></span>
          <span className="ui-chip ui-chip--price"><i className="bi bi-tag" aria-hidden="true"></i> Precio {formateaMoneda(curso.precio)}</span>
          <span className="ui-chip ui-chip--date"><i className="bi bi-calendar3" aria-hidden="true"></i> Creado: {formateaFecha(curso.fechaCreacion)}</span>
          <span className="ui-chip ui-chip--date"><i className="bi bi-calendar3" aria-hidden="true"></i> actualizado: {formateaFecha(curso.fechaActualizacion)}</span>
        </div>
        {curso.instructor && (
          <p className="info-instructor detalle-instructor">
            <i className="bi bi-person-circle" aria-hidden="true"></i>
            <span>
              <strong>Profesor/a:</strong> {curso.instructor.nombre} {curso.instructor.apellidos}
              {curso.instructor.descripcion && ` “${curso.instructor.descripcion}”`}
            </span>
          </p>
        )}
        <div className="detalle-acciones">
          <button
            type="button"
            className="btn btn-primary"
            onClick={onComprar}
          >
            Comprar curso
          </button>
        </div>
      </section>
    </>
  );
}
