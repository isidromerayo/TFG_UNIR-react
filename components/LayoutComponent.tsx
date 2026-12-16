import HeaderComponent from './HeaderComponent'
import FooterComponent from './FooterComponent'
import { ReactNode } from 'react'

export default function LayoutComponent({ children } : {readonly children: ReactNode}) {
  return (
    <>
      {/* F2.7: primer enfocable de la página; lleva el foco al contenido */}
      <a className="skip-link" href="#main">Saltar al contenido</a>
      <HeaderComponent></HeaderComponent>
      <main id="main">
        {children}
      </main>
      <FooterComponent></FooterComponent>
    </>
  )
}