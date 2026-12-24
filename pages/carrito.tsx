import { useState } from 'react'
import { NextPage } from 'next'
import { useCartStore } from '../store/useCartStore';
import { getToken, getUser } from '../services/session';
import Swal from 'sweetalert2';
import { useRouter } from 'next/router';
import { CartItem, Usuario } from '../types';
import { logger } from '../utils/logger';
import { formateaMoneda } from '../utils/format';
import api from '../utils/api';
import { API_URL } from '../utils/constants';

const Carrito: NextPage = () => {

    const router = useRouter()
    const [enviando, setEnviando] = useState<boolean>(false);
    
    const cart = useCartStore(state => state.cart); 
    const totalCompra = cart.reduce((acc, product: CartItem) => acc + product.precio * product.quantity, 0);
    const removeFromCart = useCartStore(state => state.removeFromCart)
    const removeAllFromCart = useCartStore(state => state.clearCart)



       // F2.12 (M8): la baja se confirma antes de mutar el store.
       const deleteCursoCarrito = (product: CartItem): Promise<unknown> => {
            return Swal.fire({
                title: `¿Quitar \u201C${product.titulo}\u201D del carrito?`,
                showCancelButton: true,
                confirmButtonText: 'Quitar',
                cancelButtonText: 'Cancelar'
            }).then((result) => {
                if (result.isConfirmed) {
                    removeFromCart(product)
                }
            }).catch((error) => {
                logger.error('Error al quitar del carrito:', error)
            });
       }

       const enviarCompra = async (usuarioId: number, ids: number[]): Promise<void> => {
            // text/uri-list real: una URI por línea. El backend extrae el id final
            // de cada línea para asociar los cursos comprados al usuario.
            const uriList = ids.map((id) => `${API_URL}/cursos/${id}`).join('\n');
            setEnviando(true);
            try {
                await api.post(`/usuarios/${usuarioId}/misCursosComprados`, uriList, {
                    headers: { 'Content-Type': 'text/uri-list' }
                });
                logger.debug('Compra procesada para el usuario', usuarioId);
                removeAllFromCart();
                await router.push('/mis-cursos');
                await Swal.fire('Compra', 'Procesada la compra correctamente');
            } catch (error) {
                logger.error('Error en compra:', error);
                await Swal.fire('Compra', 'No se ha podido procesar la compra', 'error');
            } finally {
                setEnviando(false);
            }
       }

       const realizarCompra = (): void => {
            const usuario: Usuario | null = getUser();
            const usuarioId = usuario?.id;
            if (!getToken() || !usuarioId) {
                void Swal.fire({ title: 'Debe tener iniciada sesión para comprar' })
                void router.push('/acceso');
                return;
            }

            // Un mismo curso con quantity > 1 solo debe comprarse una vez.
            const ids = cart
                .map((product: CartItem) => product.id)
                .filter((id, index, all) => all.indexOf(id) === index);
            void Swal.fire({
                title: '¿Estás seguro de realizar la compra?',
                text: "No se puede deshacer",
                showCancelButton: true
            }).then((result) => {
                if (result.isConfirmed) {
                    void enviarCompra(usuarioId, ids);
                }
            }).catch((error: unknown) => {
                logger.error('Error en compra:', error);
            });
       }

       return (
            <div className="pagina-datos container">

                <h1>Carrito</h1>
                <section className="detalle-curso">
                {cart.length === 0 ?
                <div className="sin-resultados">No hay productos en el carrito</div>
                :
                (    
            <div>
            <h2>Cursos a comprar</h2>
            <ul>
            {cart.map(product => (<li key={product.id} className='curso-carrito'> {product.titulo} - {formateaMoneda(product.precio)} 
            <button type="button" className="btn btn-warning borrar-curso-carrito" aria-label={`Quitar del carrito ${product.titulo}`} onClick={ () => void deleteCursoCarrito(product)}>Quitar</button></li>))}
            </ul>
        <div className="total-carrito">Total: <span className="destacar-info">{ formateaMoneda(totalCompra) }</span></div>
        <div className="boton-comprar">
          <button type="button" className="btn btn-primary" onClick={realizarCompra} disabled={enviando}>Finalizar compra</button>

        </div>
      </div>
        )}
                </section>

            </div>
    )
}
export default Carrito