import type { Curso } from '../../types';
import { formateaMoneda, formateaFecha } from '../../utils/format';

interface DetalleCursoProps {
  curso: Curso;
  onComprar: () => void;
}

export default function DetalleCurso({ curso, onComprar }: DetalleCursoProps) {
  return (
    <>
      <h1>{curso.titulo}</h1>
      <section className="detalle-curso">
        <p>{curso.descripcion}</p>
        <p className="description">Valoración: <b>{curso.valoracionMedia}/5</b></p>
        <p className="description">Precio {formateaMoneda(curso.precio)}</p>
        <p className="descripcion">
          Creado: {formateaFecha(curso.fechaCreacion)} / actualizado: {formateaFecha(curso.fechaActualizacion)}
        </p>
        {curso.instructor && (
          <p className="info-instructor">
            Profesor/a <span>
              {curso.instructor.nombre} {curso.instructor.apellidos}
            </span>
            {curso.instructor.descripcion && ` “${curso.instructor.descripcion}”`}
          </p>
        )}
        <p>
          <button
            type="button"
            className="btn btn-primary borrar-form"
            onClick={onComprar}
          >
            Comprar curso
          </button>
        </p>
      </section>
    </>
  );
}
