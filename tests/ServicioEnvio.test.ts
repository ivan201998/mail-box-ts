import { describe, it, expect } from "vitest";
import { ServicioEnvio } from "../src/ServicioEnvio";
import { ValidadorCorreo } from "../src/ValidadorCorreo";
import { GestorBandejas } from "../src/GestorBandejas";
import { TipoBandeja } from "../src/TipoBandeja";
import { Correo } from "../src/Correo";
import { Contacto } from "../src/Contacto";
import { IValidadorCorreo } from "../src/IValidadorCorreo";
import { ErrorCorreo, ErrorValidacion } from "../src/Errores";

const ivan = new Contacto("Ivan Cabrera", "ivan@ucp.edu.ar");
const mariano = new Contacto("Mariano Vega", "mariano@gmail.com");
const pepe = new Contacto("Pepe Gómez", "pepe@ucp.edu.ar");

// [SOLID · D] el validador concreto se crea afuera y se le pasa al servicio.
const validador = new ValidadorCorreo();

describe("ServicioEnvio", () => {
    it("un correo enviado queda en la bandeja de Enviados", () => {
        const gestor = new GestorBandejas();
        const servicio = new ServicioEnvio(gestor, validador);
        const correo = new Correo(ivan, [mariano], "Hola", "texto");

        servicio.enviar(correo);

        expect(gestor.obtener(TipoBandeja.ENVIADOS)).toEqual([correo]);
    });

    it("no envía un correo inválido y no lo guarda en Enviados", () => {
        const gestor = new GestorBandejas();
        const servicio = new ServicioEnvio(gestor, validador);
        const correo = new Correo(ivan, [], "Hola", "texto");

        expect(() => servicio.enviar(correo)).toThrow();
        expect(gestor.cantidad(TipoBandeja.ENVIADOS)).toBe(0);
    });

    it("enviar dos veces el mismo correo no lo duplica en Enviados", () => {
        const gestor = new GestorBandejas();
        const servicio = new ServicioEnvio(gestor, validador);
        const correo = new Correo(ivan, [mariano], "Hola", "texto");

        servicio.enviar(correo);

        expect(() => servicio.enviar(correo)).toThrow();
        expect(gestor.cantidad(TipoBandeja.ENVIADOS)).toBe(1);
    });

    it("puede enviar un correo a varios destinatarios", () => {
        const gestor = new GestorBandejas();
        const servicio = new ServicioEnvio(gestor, validador);
        const correo = new Correo(ivan, [mariano, pepe], "Reunión", "texto");

        servicio.enviar(correo);

        const enviado = gestor.obtener(TipoBandeja.ENVIADOS)[0];
        expect(enviado.getDestinatarios()).toEqual([mariano, pepe]);
    });

    it("el error dice por qué no se puede enviar", () => {
        const servicio = new ServicioEnvio(new GestorBandejas(), validador);

        expect(() => servicio.enviar(new Correo(ivan, [mariano], "  ", "texto"))).toThrow("asunto");
        expect(() => servicio.enviar(new Correo(ivan, [], "Hola", "texto"))).toThrow("destinatarios");
    });

    it("un borrador enviado deja de estar en Borradores", () => {
        const gestor = new GestorBandejas();
        const servicio = new ServicioEnvio(gestor, validador);
        const correo = new Correo(ivan, [mariano], "Hola", "texto");
        gestor.agregar(correo, TipoBandeja.BORRADORES);

        servicio.enviar(correo);

        expect(gestor.cantidad(TipoBandeja.BORRADORES)).toBe(0);
        expect(gestor.obtener(TipoBandeja.ENVIADOS)).toEqual([correo]);
    });

    it("un borrador inválido no se envía y sigue en Borradores", () => {
        const gestor = new GestorBandejas();
        const servicio = new ServicioEnvio(gestor, validador);
        const borrador = new Correo(ivan, [], "Hola", "texto");
        gestor.agregar(borrador, TipoBandeja.BORRADORES);

        expect(() => servicio.enviar(borrador)).toThrow();
        expect(gestor.obtener(TipoBandeja.BORRADORES)).toEqual([borrador]);
        expect(gestor.cantidad(TipoBandeja.ENVIADOS)).toBe(0);
    });
        it("cada destinatario recibe su propia copia: si uno lo lee, para el otro sigue sin leer", () => {
        const buzonIvan = new GestorBandejas();
        const buzonMariano = new GestorBandejas();
        const buzonPepe = new GestorBandejas();
        const buzones = new Map([
            [mariano.getEmail(), buzonMariano],
            [pepe.getEmail(), buzonPepe]
        ]);
        const servicio = new ServicioEnvio(buzonIvan, validador, buzones);

        servicio.enviar(new Correo(ivan, [mariano, pepe], "Hola", "texto"));

        const delMariano = buzonMariano.obtener(TipoBandeja.ENTRADA)[0];
        const dePepe = buzonPepe.obtener(TipoBandeja.ENTRADA)[0];

        delMariano.marcarLeido();

        expect(delMariano.estaLeido()).toBe(true);
        expect(dePepe.estaLeido()).toBe(false);
    });

    // [SOLID · D y L] el servicio funciona con cualquier validador que cumpla el contrato.
    it("acepta cualquier validador que cumpla IValidadorCorreo", () => {
        const gestor = new GestorBandejas();
        const rechazaTodo: IValidadorCorreo = {
            motivoInvalido: () => "Envíos deshabilitados",
            esValido: () => false
        };
        const servicio = new ServicioEnvio(gestor, rechazaTodo);

        expect(() => servicio.enviar(new Correo(ivan, [mariano], "Hola", "texto"))).toThrow("Envíos deshabilitados");
        expect(gestor.cantidad(TipoBandeja.ENVIADOS)).toBe(0);
    });

    // Herencia entre clases: ErrorValidacion extends ErrorCorreo extends Error.
    it("un correo inválido lanza un ErrorValidacion, que también es un ErrorCorreo", () => {
        const servicio = new ServicioEnvio(new GestorBandejas(), validador);
        const sinAsunto = new Correo(ivan, [mariano], "", "texto");

        expect(() => servicio.enviar(sinAsunto)).toThrow(ErrorValidacion);
        expect(() => servicio.enviar(sinAsunto)).toThrow(ErrorCorreo);
        expect(() => servicio.enviar(sinAsunto)).toThrow("El correo no tiene asunto");
    });

    // [SOLID · D] el servicio no crea su validador: lo recibe siempre desde afuera.
    it("el validador es obligatorio: el servicio no crea uno por su cuenta", () => {
        // Esto NO compila. Lo comprueba "npm run check".
        const sinValidador = () => {
            // @ts-expect-error falta el validador
            return new ServicioEnvio(new GestorBandejas());
        };

        expect(sinValidador).toBeTypeOf("function");
    });
});