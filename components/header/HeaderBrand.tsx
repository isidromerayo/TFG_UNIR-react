import Image from 'next/image';
import Link from 'next/link';

export default function HeaderBrand() {
    return (
        <Link href="/" className="logo d-flex align-items-center fix-home-menu">
            <Image src="/react.svg" alt="Logo React" className="unir-logo" width={40} height={40} priority />
            <Image src="/assets/img/Unir_2021_logo.svg" alt="Logo UNIR" className="unir-logo" width={100} height={40} priority />
            {/* F2.2: el logo no compite con el encabezado principal de la página */}
            <span className="logo-text">TFG - FFJ: AEP</span>
        </Link>
    );
}
