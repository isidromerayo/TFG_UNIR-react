import { useState, useEffect } from 'react'
import { useRouter } from 'next/router'
import { NextPage } from 'next'
import { getToken, getUser } from '../services';
import { Usuario, Curso, ApiError, CursoEmbedded } from '../types';
import api from '../utils/api';
import { logger } from '../utils/logger';

type CursosResponse = Curso[] | Partial<CursoEmbedded>;

function extraerCursos(data: CursosResponse): Curso[] {
    if (Array.isArray(data)) {
        return data;
    }
    const cursos = data._embedded?.cursos;
    return Array.isArray(cursos) ? cursos : [];
}

const MisCursos: NextPage = () => {
    const router = useRouter();
    const [cursos, setCursos] = useState<Curso[]>([]);
    const [cargando, setCargando] = useState<boolean>(true);
    const [error, setError] = useState<boolean>(false);

    const cargarCursos = (): Promise<void> => {
        const token = getToken();
        const usuario: Usuario | null = getUser();
        if (!token || !usuario?.id) {
            setCargando(false);
            void router.push('/acceso');
            return Promise.resolve();
        }

        setCargando(true);
        setError(false);
        // La cabecera Authorization la añade el interceptor de utils/api.ts;
        // el 401 (sesión ausente o caducada) lo trata el interceptor de sesión
        return api.get<CursosResponse>(`/usuarios/${usuario.id}/cursos`).then((response) => {
            setCursos(extraerCursos(response.data));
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

export default MisCursos
