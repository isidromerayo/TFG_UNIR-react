import { useState } from 'react'
import { NextPage } from 'next'
import { useRouter } from 'next/router';
import { setUser , setToken } from '../services/'
import { API_URL } from '../utils/'
import api from '../utils/api'
import { authErrorMessage } from '../utils/api-error'
import Swal from 'sweetalert2';
import { FormInputEvent, FormSubmitEvent } from '../types';

const Acceso: NextPage = () => {

  

  const [formData, setFormData] = useState({
    email: "",
    password: ""
  });
  
  const { push } = useRouter();

  // F3.3: bloqueo de doble-submit mientras la peticion esta en vuelo
  const [enviando, setEnviando] = useState<boolean>(false);

  const handleInput = (e: FormInputEvent) => {
    const fieldName = e.target.name;
    const fieldValue = e.target.value;

    setFormData((prevState) => ({
      ...prevState,
      [fieldName]: fieldValue
    }));
  }


  const submitForm = (e: FormSubmitEvent) => {
    e.preventDefault();
    if (enviando) {
      return;
    }
    setEnviando(true);

    api.post(`${API_URL}/auth`, formData).then(response => {
      setEnviando(false);
      setToken(response.data.token);
      setUser(JSON.stringify(response.data));
      Swal.fire('Acceso', 'Sesión iniciada correctamente');
      void push('/mis-cursos')
  }).catch((error: unknown) => {
      setEnviando(false);
      // El interceptor de sesión ignora el POST /auth: aquí se muestra el
      // mensaje específico según el estado (401 credenciales, 403 permisos,
      // 429 con Retry-After del limitador de intentos)
      Swal.fire('Problemas acceso', authErrorMessage(error), 'error');

  })

  }

  return (
    <div className="pagina-datos container">
      <h1>Acceso a tu cuenta en el portal TFG</h1>
      <div className="col-lg-8">
        <form className="form-signin" onSubmit={submitForm}>
        <div>
              <label htmlFor="inputEmail" className="visually-hidden">Correo electrónico</label>
              <input type="email" id="inputEmail" name="email" onChange={handleInput} value={formData.email} className="form-control" placeholder="ej. nombre@ejemplo.es"
                autoComplete="email" spellCheck={false} required />
          </div>
          <div>
              <label htmlFor="inputPassword" className="visually-hidden">Contraseña</label>
              <input type="password" id="inputPassword" name="password" onChange={handleInput} value={formData.password} className="form-control"
                autoComplete="current-password" required/>
          </div>
          <div>
              <button className="btn btn-primary btn-login" type="submit" disabled={enviando}>
                {enviando && <span className="spinner-border spinner-border-sm me-1" aria-hidden="true"></span>}Iniciar sesión
              </button>
          </div>
        </form>
      </div>

    </div>
  )
}
export default Acceso