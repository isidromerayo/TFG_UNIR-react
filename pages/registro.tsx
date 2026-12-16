import { NextPage } from 'next'
import { API_URL } from '../utils/constants'
import api from '../utils/api'
import Swal from 'sweetalert2'

import { useForm, SubmitHandler } from "react-hook-form";
import { yupResolver } from '@hookform/resolvers/yup';
import * as Yup from "yup";
import { useRouter } from 'next/router';
import { logger } from '../utils/logger';
import { ApiError } from '../types';
import { passwordSchema } from '../utils/passwordPolicy';
import { useCambiosPendientes } from '../utils/useCambiosPendientes';
import FormularioRegistro, { RegistroInputs } from '../components/registro/FormularioRegistro';

const Registro: NextPage = () => {

  const router = useRouter();

  const schemaForm = Yup.object().shape({
    nombre: Yup.string().required(),
    apellidos: Yup.string().required(),
    email: Yup.string().email().required(),
    password: passwordSchema,

  })

  const { register, reset, handleSubmit, formState: { errors, isSubmitting, isDirty } } = useForm<RegistroInputs>({
    resolver: yupResolver(schemaForm)
  });

  // F3.6 (4.6): avisar al navegar/salir con datos sin guardar
  useCambiosPendientes(isDirty);

  const onRegister: SubmitHandler<RegistroInputs> = async (data) => {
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
        <FormularioRegistro
          register={register}
          errors={errors}
          isSubmitting={isSubmitting}
          onSubmit={handleSubmit(onRegister)}
          onReset={() => reset()}
        />
      </div>
    </div>

  )
}
export default Registro
