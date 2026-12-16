import { useEffect, useState } from 'react';
import api from './api';
import { logger } from './logger';
import type { ApiError, Categoria, CategoriaEmbedded } from '../types';

export interface MenuCategorias {
    categorias: Categoria[];
    loading: boolean;
}

/**
 * Carga las categorías del menú (top 5 por nombre) con su estado de carga.
 * Extraído de HeaderComponent para mantener su tamaño por debajo del límite.
 */
export function useMenuCategorias(): MenuCategorias {
    const [categorias, setCategorias] = useState<Categoria[]>([]);
    const [loading, setLoading] = useState<boolean>(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                const response = await api.get<Partial<CategoriaEmbedded>>('categorias', {
                    params: {
                        sort: 'nombre',
                        size: 5
                    },
                    headers: {
                        'Accept': 'application/json, application/hal+json',
                        'Content-Type': 'application/json'
                    }
                });

                // Check if we have a valid response with categories
                const categories = response.data?._embedded?.categorias;
                if (Array.isArray(categories)) {
                    setCategorias(categories);
                } else {
                    logger.warn('No categories found in response:', response.data);
                    setCategorias([]);
                }
            } catch (error) {
                const apiError = error as ApiError;
                logger.error('Failed to fetch categories:', {
                    message: apiError.message,
                    status: apiError.response?.status,
                    data: apiError.response?.data
                });
                setCategorias([]);
                // Show error message to user
                const errorMessage = apiError.response?.status === 404
                    ? 'No se encontraron categorías'
                    : 'Error al cargar las categorías. Por favor, inténtelo de nuevo más tarde.';
                logger.error(errorMessage);
            } finally {
                setLoading(false);
            }
        };

        void fetchData();

        // Cleanup function
        return () => {
            setCategorias([]);
            setLoading(false);
        };
    }, []);

    return { categorias, loading };
}
