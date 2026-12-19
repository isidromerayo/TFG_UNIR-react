import { NextPage } from 'next'
import Link from 'next/link'
import { API_URL } from '../utils'
import { useState, useEffect } from 'react';
import api from '../utils/api';
import { Categoria, ApiError, CategoriaEmbedded } from '../types';
import { logger } from '../utils/logger';

const Categorias: NextPage = () => {


  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<boolean>(false);

  const fetchData = async () => {
    setLoading(true);
    setError(false);
    try {
      const response = await api.get<Partial<CategoriaEmbedded>>(`${API_URL}/categorias?sort=nombre`);
      const categoriasEncontradas = response.data._embedded?.categorias;
      setCategorias(Array.isArray(categoriasEncontradas) ? categoriasEncontradas : []);
    } catch (error_) {
      const apiError = error_ as ApiError;
      logger.error('Error al cargar las categorías:', {
        message: apiError.message,
        status: apiError.response?.status
      });
      setCategorias([]);
      setError(true);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void fetchData()
  }, [])

  return (
    <div className="container pagina-datos">
      <h1 className="ui-section-title">Categorías de nuestros cursos</h1>

      {renderCuerpo()}
    </div>
  )

  function renderCuerpo() {
    if (loading) {
      return <output className="sin-resultados status-bloque">Cargando…</output>;
    }
    if (error) {
      return (
        <div className="sin-resultados">No se han podido cargar las categorías.{' '}
          <button type="button" className="btn btn-link p-0" onClick={() => void fetchData()}>Reintentar</button>
        </div>
      );
    }
    if (categorias.length === 0) {
      return <div className="sin-resultados">Sin categorías por ahora.</div>;
    }
    return (
      <div className="row gy-4">
        {categorias.map((categoria) => (
          <div className="col-lg-4 col-md-6" key={categoria.id}>
            <section className="ui-card listado-categorias">
              <h2>{categoria.nombre}</h2>
              <p className="description">{categoria.descripcion}</p>
              <Link href={`/categoria/${categoria.id}`} className="ui-link-arrow"><span>Ver cursos</span><i
                className="bi bi-arrow-right" aria-hidden="true"></i></Link>
            </section>
          </div>
        ))}
      </div>
    );
  }
}

export default Categorias