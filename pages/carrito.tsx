import { NextPage } from 'next'
import { useCartStore } from '../store/useCartStore';
import { getToken } from '../services/session';
import Swal from 'sweetalert2';
import { useRouter } from 'next/router';
import { CartItem } from '../types';
import { logger } from '../utils/logger';
import { formateaMoneda } from '../utils/format';

const Carrito: NextPage = () => {

    const router = useRouter()
    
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

       const realizarCompra = ():void =>{
            if (getToken()) {
            Swal.fire({
                title: '¿Estás seguro de realizar la compra?',
                text: "No se puede deshacer",
                showCancelButton: true
              }).then((result) => {
                if (result.isConfirmed) {
                  logger.debug("inicio de transacción de compra")
                  removeAllFromCart();
                  void router.push("/mis-cursos");
                  Swal.fire('Compra','Procesada la compra correctamente');
                }
              }).catch((error) => {
                logger.error('Error en compra:', error)
              });
          }
          else {
            Swal.fire({ title: 'Debe tener iniciada sesión para comprar' })
            void router.push("/acceso");
          }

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
          <button type="button" className="btn btn-primary" onClick={realizarCompra}>Finalizar compra</button>

        </div>
      </div>
        )}
                </section>

            </div>
    )
}
export default Carrito