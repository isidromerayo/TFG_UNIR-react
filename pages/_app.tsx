import Head from 'next/head'
import LayoutComponent from '../components/LayoutComponent'
import type { AppProps } from 'next/app'
import '../styles/globals.css';


function MyApp({ Component, pageProps }: AppProps) {
  return (
      <LayoutComponent>
        {/* Next 16 no admite <title> en _document (lo vacia en cliente tras
            hidratar, hallazgo pa11y EmptyTitle): el titulo va a nivel de
            pagina via next/head. */}
        <Head>
          <title>Frontend - React</title>
        </Head>
        <Component {...pageProps} />
      </LayoutComponent>

  )
}

export default MyApp