import { useEffect } from 'react';

/**
 * F3.6 (4.6): avisar al navegar/salir si hay datos sin guardar.
 * Con `isDirty` activo registra `beforeunload` y lo retira al limpiar o desmontar.
 */
export function useCambiosPendientes(isDirty: boolean): void {
    useEffect(() => {
        if (!isDirty) {
            return;
        }
        const handler = (e: BeforeUnloadEvent) => {
            e.preventDefault();
        };
        window.addEventListener('beforeunload', handler);
        return () => window.removeEventListener('beforeunload', handler);
    }, [isDirty]);
}
