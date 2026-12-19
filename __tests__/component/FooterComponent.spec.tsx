import FooterComponent from "../../components/FooterComponent";
import packageJson from "../../package.json";
import "@testing-library/jest-dom";
import { render, screen } from "@testing-library/react";

describe('Footer Component', () => {  
    it("renders a footer", () => {
        render(<FooterComponent />);
        expect(screen.getByText(/TFG/i)).toBeInTheDocument();
    })

    it("muestra la versión desplegada de package.json en el pie", () => {
        const previous = process.env.NEXT_PUBLIC_APP_VERSION;
        process.env.NEXT_PUBLIC_APP_VERSION = packageJson.version;
        try {
            render(<FooterComponent />);
            expect(screen.getByText(`Versión v${packageJson.version}`)).toBeInTheDocument();
        } finally {
            if (previous === undefined) {
                delete process.env.NEXT_PUBLIC_APP_VERSION;
            } else {
                process.env.NEXT_PUBLIC_APP_VERSION = previous;
            }
        }
    })
})