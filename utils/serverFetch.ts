import { logger } from './logger';

/**
 * Resultado de una petición de servidor (getServerSideProps) que nunca lanza:
 * - `data` con el JSON parseado si la respuesta es ok.
 * - `notFound` solo cuando el backend responde 404 (recurso inexistente).
 * - `error` para el resto de fallos (5xx, red, JSON inválido), distinguibles
 *   del 404 para poder renderizar un estado de error con acción de retorno.
 */
export interface ServerFetchResult<T> {
  readonly data: T | null;
  readonly notFound: boolean;
  readonly error: boolean;
}

export async function fetchFromServer<T>(url: string): Promise<ServerFetchResult<T>> {
  try {
    const res = await fetch(url);
    if (res.status === 404) {
      // 404 = recurso inexistente (notFound), no fallo de la peticion (F6)
      return { data: null, notFound: true, error: false };
    }
    if (!res.ok) {
      logger.error('Respuesta no ok del backend:', { url, status: res.status });
      return { data: null, notFound: false, error: true };
    }
    const data = (await res.json()) as T;
    return { data, notFound: false, error: false };
  } catch (error) {
    logger.error('Error de red en la petición del servidor:', { url, message: (error as Error).message });
    return { data: null, notFound: false, error: true };
  }
}
