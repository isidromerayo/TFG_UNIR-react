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

    api.post(`${API_URL}/auth`, formData).then(response => {
      setToken(response.data.token);
      setUser(JSON.stringify(response.data));
      Swal.fire('Acceso', 'Logeado correctamente');
      void push('/mis-cursos')
  }).catch((error: unknown) => {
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
              <label htmlFor="inputEmail" className="visually-hidden">Email address</label>
              <input type="email" id="inputEmail" name="email" onChange={handleInput} value={formData.email} className="form-control" placeholder="Email address" required />
          </div>
          <div>
              <label htmlFor="inputPassword" className="visually-hidden">Password</label>
              <input type="password" id="inputPassword" name="password" onChange={handleInput} value={formData.password} className="form-control" placeholder="Password" required/>
          </div>
          <div>
              <button className="btn btn-primary btn-login" type="submit">Acceso</button>
          </div>
        </form>
      </div>

    </div>
  )
}
export default Acceso