import { describe, it, expect } from "vitest";
import { ConsultaBase } from "../src/ConsultaBase";
import { GestorBandejas } from "../src/GestorBandejas";
import { BuscadorCorreos } from "../src/BuscadorCorreos";
import { ConsultaCorreos } from "../src/ConsultaCorreos";
import { EstadisticasCorreos } from "../src/EstadisticasCorreos";
import { VistaFavoritos } from "../src/VistaFavoritos";
import { Correo } from "../src/Correo";
import { Contacto } from "../src/Contacto";
import { TipoBandeja } from "../src/TipoBandeja";

// Herencia entre clases: las cuatro clases de solo lectura comparten la clase abstracta ConsultaBase.
const ivan = new Contacto("Ivan Cabrera", "ivan@ucp.edu.ar");
const pepe = new Contacto("Pepe Gómez", "pepe@ucp.edu.ar");

describe("ConsultaBase", () => {
    it("las cuatro clases de consulta heredan de ConsultaBase", () => {
        const gestor = new GestorBandejas();
        const consultas = [
            new BuscadorCorreos(gestor),
            new ConsultaCorreos(gestor),
            new EstadisticasCorreos(gestor),
            new VistaFavoritos(gestor)
        ];

        consultas.forEach(consulta => expect(consulta).toBeInstanceOf(ConsultaBase));
    });

    it("ConsultaBase es abstracta: no se puede crear con new", () => {
        // Esto NO compila. Lo comprueba "npm run check".
        const crearDirecto = () => {
            // @ts-expect-error no se puede instanciar una clase abstracta
            return new ConsultaBase(new GestorBandejas());
        };

        expect(crearDirecto).toBeTypeOf("function");
    });

    // Una hija puede usar lo protected de la base. Si no sobrescribe nada, mira la Entrada.
    it("una hija usa los métodos protected heredados de la base", () => {
        class ConsultaDePrueba extends ConsultaBase {
            mirar(): Correo[] { return this.correosVisibles(); }
        }
        const gestor = new GestorBandejas();
        const recibido = new Correo(pepe, [ivan], "Hola", "texto");
        gestor.agregar(recibido, TipoBandeja.ENTRADA);
        gestor.agregar(new Correo(ivan, [pepe], "Otro", "texto"), TipoBandeja.ENVIADOS);

        expect(new ConsultaDePrueba(gestor).mirar()).toEqual([recibido]);
    });

    // Polimorfismo dinámico: la hija sobrescribe bandejasQueMira (override)
    // y la base, sin saber qué hija es, usa la versión de la hija (asociación tardía).
    it("si la hija sobrescribe bandejasQueMira, la base usa la versión de la hija", () => {
        class ConsultaDeEnviados extends ConsultaBase {
            protected override bandejasQueMira(): TipoBandeja[] { return [TipoBandeja.ENVIADOS]; }
            mirar(): Correo[] { return this.correosVisibles(); }
        }
        const gestor = new GestorBandejas();
        const enviado = new Correo(ivan, [pepe], "Otro", "texto");
        gestor.agregar(new Correo(pepe, [ivan], "Hola", "texto"), TipoBandeja.ENTRADA);
        gestor.agregar(enviado, TipoBandeja.ENVIADOS);

        expect(new ConsultaDeEnviados(gestor).mirar()).toEqual([enviado]);
    });
});
