import { NextPage } from 'next'
import SliderComponent from '../components/SliderComponent'
import HomeComponent from '../components/HomeComponent'
import { API_URL } from '../utils'
import api from '../utils/api'
import { useEffect, useMemo, useState } from 'react'
import { Curso, Valoracion, HomePageData } from '../types'
import { logger } from '../utils/logger'

const Home: NextPage = () => {
  

  const [valorados, setValorados] = useState<Curso[]>([]);
  const [valoraciones, setValoraciones] = useState<Valoracion[]>([]);
  const [actualizados, setActualizados] = useState<Curso[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<boolean>(false);

  const url_cursos = `${API_URL}/cursos/search/selectMorePoints`;
  const url_valoraciones = `${API_URL}/valoraciones/search/selectLastOpinions`;
  const url_actualizaciones = `${API_URL}/cursos/search/selectLastUpdates`;

  const cargarPortada = async () => {
    setLoading(true);
    setError(false);
    try {
      const [result_cursos, result_valoraciones, result_actualizaciones] = await Promise.all([
        api.get(url_cursos),
        api.get(url_valoraciones),
        api.get(url_actualizaciones)
      ]);

      setValorados(result_cursos.data._embedded?.cursos || []);
      setValoraciones(result_valoraciones.data._embedded?.valoraciones || []);
      setActualizados(result_actualizaciones.data._embedded?.cursos || []);
    } catch (error_) {
      logger.error('Error fetching data:', error_);
      // El fallo ya no se traga dejando la portada en blanco (F2.13):
      // se señala con un estado de error que ofrece reintentar.
      setValorados([]);
      setValoraciones([]);
      setActualizados([]);
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void cargarPortada();
  }, [])
  
    // F5.11: objeto memoizado (antes se recreaba en cada render)
    const data: HomePageData = useMemo(() => ({
      cursos_mas_valorados: valorados,
      valoraciones_cursos: valoraciones,
      cursos_actualizados: actualizados
    }), [valorados, valoraciones, actualizados]);

    const renderContenido = () => {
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
            <div className="sin-resultados">No se han podido cargar los datos de la portada.{' '}
              <button type="button" className="btn btn-link p-0" onClick={() => void cargarPortada()}>Reintentar</button>
            </div>
          </div>
        );
      }
      return <HomeComponent data={data}></HomeComponent>;
    };

    return (
      <>
        <SliderComponent/>
        {renderContenido()}
      </>
    )
}

export default Home