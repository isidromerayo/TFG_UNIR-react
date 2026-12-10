import { NextPage } from 'next'
import { useEffect } from 'react'
import { API_URL } from '../utils/constants'
import api from '../utils/api'
import Swal from 'sweetalert2'

import { useForm, SubmitHandler } from "react-hook-form";
import { yupResolver } from '@hookform/resolvers/yup';
import * as Yup from "yup";
import { useRouter } from 'next/router';
import { logger } from '../utils/logger';
import { ApiError } from '../types';
import {
  PASSWORD_LENGTH_HINT,
  passwordSchema,
} from '../utils/passwordPolicy';

interface Inputs {
  nombre: string,
  apellidos: string,
  email: string,
  password: string,
};

const Registro: NextPage = () => {

  const router = useRouter();

  const schemaForm = Yup.object().shape({
    nombre: Yup.string().required(),
    apellidos: Yup.string().required(),
    email: Yup.string().email().required(),
    password: passwordSchema,

  })

  const { register, reset, handleSubmit, formState: { errors, isSubmitting, isDirty } } = useForm({
    resolver: yupResolver(schemaForm)
  });

  // F3.6 (4.6): avisar al navegar/salir con datos sin guardar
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

  const onRegister: SubmitHandler<Inputs> = async (data) => {
    try {
      // Add estado field for new users
      const userData = {
        ...data,
        estado: 'P' // P for Pending
      };

      await api.post(`${API_URL}/usuarios`, userData);

      Swal.fire({
        title: 'Alta',
        text: 'Se ha registrado su usuario correctamente, recibirá un correo para confirmar el alta',
        icon: 'success'
      });
      reset(); // tras el alta los campos dejan de estar "sucios" (guard beforeunload)
      void router.push('/acceso');
    } catch (error) {
      const apiError = error as ApiError;
      logger.error('Error en registro:', apiError);
      let errorMessage = 'Ha habido problemas con su registro';

      if (apiError.response?.data?.message) {
        errorMessage += ': ' + apiError.response.data.message;
      } else if (apiError.response?.data?.errors?.[0]?.message) {
        errorMessage += ': ' + apiError.response.data.errors[0].message;
      } else if (apiError.response?.status === 400) {
        errorMessage += ': Los datos proporcionados no son válidos';
      } else if (apiError.response?.status === 409) {
        errorMessage += ': El usuario ya existe';
      } else if (apiError.code === 'ECONNABORTED') {
        errorMessage += ': Tiempo de espera agotado';
      } else if (!apiError.response) {
        errorMessage += ': Error de conexión con el servidor. Por favor, inténtelo de nuevo.';
      }

      Swal.fire({
        title: 'Alta de usuario',
        text: errorMessage,
        icon: 'error'
      });
    }
  }

  return (
    <div className="container pagina-datos">
      <div className="col-lg-8">
        <form name="registro" className="signup-form" onSubmit={handleSubmit(onRegister)}>
          <h1 className="title">Registro de usuario</h1>
          <div className="row">
            <div className="col-md-6 form-group">
              <label htmlFor="nombre" className="label">Nombre (*)</label>
              <input type="text" id="nombre" className="form-control" {...register("nombre")}
                autoComplete="given-name" aria-describedby="nombre-error"
                placeholder="indique su nombre" />
              <span className="error-form" id="nombre-error" role="alert">{errors.nombre?.message}</span>
            </div>
            <div className="col-md-8 form-group">
              <label htmlFor="apellidos" className="label">Apellidos (*)</label>
              <input type="text" id="apellidos" className="form-control"  {...register("apellidos")}
                autoComplete="family-name" aria-describedby="apellidos-error"
                placeholder="indique sus apellidos" />
              <span className="error-form" id="apellidos-error" role="alert">{errors.apellidos?.message}</span>

            </div>
            <div className="col-md-8 form-group">
              <label htmlFor="email" className="label">Correo electrónico (*)</label>
              <input type="email" id="email" className="form-control"  {...register("email")}
                autoComplete="email" spellCheck={false} aria-describedby="email-error"
                placeholder="indique su correo electrónico" />
              <span className="error-form" id="email-error" role="alert">{errors.email?.message}</span>

            </div>
            <div className="col-md-6 form-group">
              <label htmlFor="pass" className="label">Contraseña (*)</label>
              <input type="password" id="pass" className="form-control"  {...register("password")}
                placeholder="indique su contraseña" autoComplete="new-password" aria-describedby="pass-hint" />
              <small id="pass-hint" className="form-text text-muted">{PASSWORD_LENGTH_HINT}</small>
              <span className="error-form" role="alert">{errors.password?.message}</span>


            </div>
            <div className="col-md-8 form-group info-form">
              (*) campos obligatorios
            </div>
            <div className="text-center signup-form-button">
              {/* F3.3: bloqueo solo durante la peticion, con spinner */}
              <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
                {isSubmitting && <span className="spinner-border spinner-border-sm me-1" aria-hidden="true"></span>}Registrar
              </button>
              <button type="button" className="btn btn-warning borrar-form"
               onClick={() => reset()}>Borrar</button>
            </div>

          </div>

        </form>
      </div>
    </div>

  )
}
export default Registro