import { useState, useEffect } from 'react'
import { NextPage } from 'next'
import { getToken, getUser } from '../services';
import { Usuario, Curso, ApiError, CursoEmbedded, NextRequestResponse } from '../types';
import api from '../utils/api';
import { logger } from '../utils/logger';

const MisCursos: NextPage = () => {
    const [cursos, setCursos] = useState<Curso[]>([]);
    const [cargando, setCargando] = useState<boolean>(true);
    const [error, setError] = useState<boolean>(false);

    const cargarCursos = () => {
        const usuario: Usuario | null = getUser();
        if (!usuario?.id) {
            setCargando(false);
            return Promise.resolve();
        }

        setCargando(true);
        setError(false);
        // La cabecera Authorization la añade el interceptor de utils/api.ts;
        // el 401 (sesión ausente o caducada) lo trata el interceptor de sesión
        return api.get<CursoEmbedded>(`/usuarios/${usuario.id}/cursos`).then((response) => {
            const embedded = response.data._embedded.cursos;
            if (Array.isArray(embedded)) {
                setCursos(embedded);
            } else if (Array.isArray(response.data)) {
                setCursos(response.data);
            } else {
                setCursos([]);
            }
        }).catch((err: unknown) => {
            const apiError = err as ApiError;
            logger.error('Error al cargar los cursos matriculados:', {
                message: apiError.message,
                status: apiError.response?.status,
                data: apiError.response?.data
            });
            setCursos([]);
            setError(true);
        }).finally(() => setCargando(false));
    };

    useEffect(() => {
        void cargarCursos();
    }, []);

    return (
        <div className="pagina-datos container">
            <h1>Mis cursos</h1>
            {renderCuerpo()}
        </div>
    )

    function renderCuerpo() {
        if (cargando) {
            return <output className="sin-resultados status-bloque">Cargando…</output>;
        }
        if (error) {
            return (
                <div className="sin-resultados">No se han podido cargar tus cursos.{' '}
                    <button type="button" className="btn btn-link p-0" onClick={() => void cargarCursos()}>Reintentar</button>
                </div>
            );
        }
        if (cursos.length > 0) {
            return (
                <section className="detalle-curso card">
                    {cursos.map((curso) => (
                        <div key={curso.id}>
                            <h2>{curso.titulo}</h2>
                            <p>{curso.descripcion}</p>
                        </div>
                    ))}
                </section>
            );
        }
        return <p>No tienes cursos matriculados.</p>;
    }
}

export function getServerSideProps({ res }: NextRequestResponse) {
    const token = getToken();
    if (!token) {
      res.writeHead(307, { Location: "/acceso" });
      res.end();
    }
    return { props: {} };
  
  }

export default MisCursos
