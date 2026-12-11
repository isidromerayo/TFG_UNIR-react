import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { API_URL } from '../../utils';
import type { Curso } from '../../types';
import { CartItem } from '../../types';
import Swal from 'sweetalert2';
import { useCartStore } from '../../store/useCartStore';
import { logger } from '../../utils/logger';
import { formateaMoneda, formateaFecha } from '../../utils/format';

export default function CursoPage() {
  const router = useRouter();
  const { id } = router.query;
  const [data, setData] = useState<Curso | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  // Fallo de red/5xx distinguible del 404 (F1.12): sin esto, cualquier error
  // de backend se mostraba como "Curso no encontrado".
  const [error, setError] = useState<boolean>(false);
  const addToCart = useCartStore(state => state.addToCart);

  useEffect(() => {
    if (id && typeof id === 'string' && /^\d+$/.test(id)) {
      const sanitizedId = Number.parseInt(id, 10);
      const fetchData = async () => {
        try {
          const res = await fetch(`${API_URL}/cursos/${sanitizedId}`);
          if (res.ok) {
            const cursoData = await res.json();
            setData(cursoData);
          } else if (res.status !== 404) {
            setError(true);
          }
        } catch (error_) {
          logger.error('Error fetching curso:', error_);
          setError(true);
        } finally {
          setLoading(false);
        }
      };
      void fetchData();
    } else {
      setLoading(false);
    }
  }, [id]);

  const addCursoCarrito = () => {
    if (data) {
      const cartItem: CartItem = {
        id: data.id,
        titulo: data.titulo,
        precio: data.precio,
        quantity: 1,
        descripcion: data.descripcion,
        valoracionMedia: data.valoracionMedia,
        fechaCreacion: data.fechaCreacion,
        fechaActualizacion: data.fechaActualizacion
      };
      addToCart(cartItem);
      Swal.fire('Carrito', 'Curso añadido al carrito', 'success');
    }
  };

  if (loading) {
    return (
      <div className="container pagina-datos">
        <output className="sin-resultados status-bloque">Cargando…</output>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container pagina-datos">
        <h1>Curso no disponible</h1>
        <p>No se pudo cargar el curso. Inténtelo de nuevo más tarde.</p>
        <Link href="/">Volver al inicio</Link>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="container pagina-datos">
        <h1>Curso no encontrado</h1>
        <Link href="/">Volver al inicio</Link>
      </div>
    );
  }

  return (
    <div className="container pagina-datos">
      <h1>{data.titulo}</h1>
      <section className="detalle-curso">
        <p>{data.descripcion}</p>
        <p className="description">Valoración: <b>{data.valoracionMedia}/5</b></p>
        <p className="description">Precio {formateaMoneda(data.precio)}</p>
        <p className="descripcion">
          Creado: {formateaFecha(data.fechaCreacion)} / actualizado: {formateaFecha(data.fechaActualizacion)}
        </p>
        {data.instructor && (
          <p className="info-instructor">
            Profesor/a <span>
              {data.instructor.nombre} {data.instructor.apellidos}
            </span>
            {data.instructor.descripcion && ` “${data.instructor.descripcion}”`}
          </p>
        )}
        <p>
          <button
            type="button"
            className="btn btn-primary borrar-form"
            onClick={addCursoCarrito}
          >
            Comprar curso
          </button>
        </p>
      </section>
    </div>
  );
}