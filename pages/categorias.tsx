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
      <h1>Categorías de nuestros cursos</h1>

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
    return categorias.map((categoria) => (
      <section className="listado-categorias" key={categoria.id}>
        <div>
          <h2>{categoria.nombre}</h2>
        </div>
        <div>
          {categoria.descripcion}
          <Link href={`/categoria/${categoria.id}`}><span>Ver cursos</span><i
            className="bi bi-arrow-right" aria-hidden="true"></i></Link>
        </div>
      </section>
    ));
  }
}

export default Categorias