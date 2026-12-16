import type { FieldErrors, UseFormRegister } from 'react-hook-form';
import { PASSWORD_LENGTH_HINT } from '../../utils/passwordPolicy';

export interface RegistroInputs {
  nombre: string;
  apellidos: string;
  email: string;
  password: string;
}

interface FormularioRegistroProps {
  register: UseFormRegister<RegistroInputs>;
  errors: FieldErrors<RegistroInputs>;
  isSubmitting: boolean;
  onSubmit: (event?: React.BaseSyntheticEvent) => Promise<unknown>;
  onReset: () => void;
}

export default function FormularioRegistro({
  register, errors, isSubmitting, onSubmit, onReset
}: FormularioRegistroProps) {
  return (
    <form name="registro" className="signup-form" onSubmit={onSubmit}>
      <h1 className="title">Registro de usuario</h1>
      <div className="row">
        <div className="col-md-6 form-group">
          <label htmlFor="nombre" className="label">Nombre (*)</label>
          <input type="text" id="nombre" className="form-control" {...register("nombre")}
            autoComplete="given-name" aria-describedby="nombre-error"
          />
          <span className="error-form" id="nombre-error" role="alert">{errors.nombre?.message}</span>
        </div>
        <div className="col-md-8 form-group">
          <label htmlFor="apellidos" className="label">Apellidos (*)</label>
          <input type="text" id="apellidos" className="form-control"  {...register("apellidos")}
            autoComplete="family-name" aria-describedby="apellidos-error"
          />
          <span className="error-form" id="apellidos-error" role="alert">{errors.apellidos?.message}</span>

        </div>
        <div className="col-md-8 form-group">
          <label htmlFor="email" className="label">Correo electrónico (*)</label>
          <input type="email" id="email" className="form-control"  {...register("email")}
            autoComplete="email" spellCheck={false} aria-describedby="email-error"
            placeholder="ej. nombre.apellido@ejemplo.es" />
          <span className="error-form" id="email-error" role="alert">{errors.email?.message}</span>

        </div>
        <div className="col-md-6 form-group">
          <label htmlFor="pass" className="label">Contraseña (*)</label>
          <input type="password" id="pass" className="form-control"  {...register("password")}
            autoComplete="new-password" aria-describedby="pass-hint pass-error" />
          <small id="pass-hint" className="form-text text-muted">{PASSWORD_LENGTH_HINT}</small>
          <span className="error-form" id="pass-error" role="alert">{errors.password?.message}</span>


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
            onClick={onReset}>Borrar</button>
        </div>

      </div>

    </form>
  );
}
