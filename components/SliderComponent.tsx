import { useRouter } from "next/router"
import { SubmitEvent } from "react"
import Image from 'next/image';

export default function SliderComponent() {

  const router = useRouter();
  const { push } = router;

  function buscarCursos(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const query = formData.get('query');
    if (typeof query !== 'string' || !query.trim()) {
      return;
    }
    void push(`/busqueda/${encodeURIComponent(query.trim())}`);
  }

  return (
    <section id="hero" className="hero d-flex align-items-center">
      <div className="container">
        <div className="row gy-4 d-flex justify-content-between">
          <div className="col-lg-6 order-2 order-lg-1 d-flex flex-column justify-content-center">

            {/* F2.2: titular del hero = único <h1> del home */}
            <h1>Encuentra tu curso</h1>
            <p>Compara valoraciones, precios y contenidos de los cursos y encuentra el que mejor encaja con
              lo que buscas.</p>
            <form 
              onSubmit={buscarCursos} 
              className="form-search d-flex align-items-stretch mb-3"
              role="search"
            >
              <input type="text" className="form-control" placeholder="ej. Angular…" name="query" autoComplete="off" aria-label="buscador de cursos" />
              <button type="submit" className="btn btn-primary">Buscar</button>
            </form>

            <div className="row gy-4">



            </div>
          </div>

          <div className="col-lg-5 order-1 order-lg-2 hero-img">
            <Image src="/assets/img/hero-img.svg" className="img-fluid mb-3 mb-lg-0" alt="Slider imagen" width={500} height={400} priority />
          </div>

        </div>
      </div>
    </section>
  )
}