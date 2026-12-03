import { describe, it, expect } from "vitest";
import { Contacto } from "../src/Contacto";
import { Correo } from "../src/Correo";
import { GestorBandejas } from "../src/GestorBandejas";
import { TipoBandeja } from "../src/TipoBandeja";
import { ConsultaBase } from "../src/ConsultaBase";
import { BuscadorCorreos } from "../src/BuscadorCorreos";
import { EstadisticasCorreos } from "../src/EstadisticasCorreos";
import { VistaFavoritos } from "../src/VistaFavoritos";
import { ServicioEnvio } from "../src/ServicioEnvio";
import { ValidadorCorreo } from "../src/ValidadorCorreo";
import { IValidadorCorreo } from "../src/IValidadorCorreo";
import { IConsultaBandejas } from "../src/IConsultaBandejas";
import { IGestorBandejas } from "../src/IGestorBandejas";
import { REGLAS_BASICAS, ReglaValidacion } from "../src/ReglasValidacion";
import { ErrorCorreo } from "../src/Errores";

// DEMOSTRACIÓN 2 · Los cinco principios SOLID, uno por "describe".

const ivan = new Contacto("Ivan Cabrera", "ivan@ucp.edu.ar");
const mariano = new Contacto("Mariano Vega", "mariano@gmail.com");

describe("S · Responsabilidad única: cada clase hace una sola cosa", () => {
    // El correo solo guarda datos: un correo sin asunto se puede crear.
    // Decidir si se puede enviar es trabajo del validador.
    it("Correo guarda datos y ValidadorCorreo decide si se puede enviar", () => {
        const sinAsunto = new Correo(ivan, [mariano], "", "texto");

        expect(sinAsunto.getAsunto()).toBe("");
        expect(new ValidadorCorreo().motivoInvalido(sinAsunto)).toBe("El correo no tiene asunto");
    });

    // El buscador solo busca: no mueve ni marca nada.
    it("BuscadorCorreos busca y no modifica nada", () => {
        const gestor = new GestorBandejas();
        const correo = new Correo(mariano, [ivan], "Examen", "texto");
        gestor.agregar(correo, TipoBandeja.ENTRADA);

        new BuscadorCorreos(gestor).buscar("examen");

        expect(gestor.bandejaDe(correo.getId())).toBe(TipoBandeja.ENTRADA);
        expect(correo.estaLeido()).toBe(false);
    });
});

describe("O · Abierto/cerrado: se extiende sin modificar", () => {
    // Una regla nueva es una función más en la lista: ValidadorCorreo no se toca.
    it("una regla de validación nueva se agrega sin cambiar ValidadorCorreo", () => {
        const tieneCuerpo: ReglaValidacion = (correo) =>
            correo.getCuerpo().trim() === "" ? "El correo no tiene cuerpo" : undefined;
        const validador = new ValidadorCorreo([...REGLAS_BASICAS, tieneCuerpo]);

        const sinCuerpo = new Correo(ivan, [mariano], "Hola", "");

        expect(validador.motivoInvalido(sinCuerpo)).toBe("El correo no tiene cuerpo");
    });

    // Una consulta nueva es otra hija de ConsultaBase: el padre no se toca.
    it("una consulta nueva se agrega heredando de ConsultaBase", () => {
        class ConsultaDeEnviados extends ConsultaBase {
            protected override bandejasQueMira(): TipoBandeja[] { return [TipoBandeja.ENVIADOS]; }
            mirar(): Correo[] { return this.correosVisibles(); }
        }
        const gestor = new GestorBandejas();
        const enviado = new Correo(ivan, [mariano], "Hola", "texto");
        gestor.agregar(new Correo(mariano, [ivan], "Otro", "texto"), TipoBandeja.ENTRADA);
        gestor.agregar(enviado, TipoBandeja.ENVIADOS);

        expect(new ConsultaDeEnviados(gestor).mirar()).toEqual([enviado]);
    });
});

describe("L · Liskov: la hija puede ocupar el lugar del padre", () => {
    // Donde se espera un IValidadorCorreo sirve cualquiera que cumpla el contrato.
    it("un validador falso reemplaza al real y el servicio funciona igual", () => {
        const gestor = new GestorBandejas();
        const rechazaTodo: IValidadorCorreo = {
            motivoInvalido: () => "Envíos deshabilitados",
            esValido: () => false
        };
        const servicio = new ServicioEnvio(gestor, rechazaTodo);

        expect(() => servicio.enviar(new Correo(ivan, [mariano], "Hola", "texto"))).toThrow("Envíos deshabilitados");
        expect(gestor.cantidad(TipoBandeja.ENVIADOS)).toBe(0);
    });

    // Quien atrapa un ErrorCorreo también atrapa un ErrorValidacion, porque es su hija.
    it("un ErrorValidacion se atrapa como ErrorCorreo", () => {
        const servicio = new ServicioEnvio(new GestorBandejas(), new ValidadorCorreo());

        expect(() => servicio.enviar(new Correo(ivan, [mariano], "", "texto"))).toThrow(ErrorCorreo);
    });

    // Una VistaFavoritos se puede guardar donde se espera una ConsultaBase.
    it("una VistaFavoritos ocupa el lugar de una ConsultaBase", () => {
        const consulta: ConsultaBase = new VistaFavoritos(new GestorBandejas());

        expect(consulta).toBeInstanceOf(ConsultaBase);
    });
});

describe("I · Segregación de interfaces: contratos chicos", () => {
    // Las estadísticas reciben el contrato de solo lectura.
    it("EstadisticasCorreos trabaja solo con IConsultaBandejas", () => {
        const gestor = new GestorBandejas();
        gestor.agregar(new Correo(mariano, [ivan], "Hola", "texto"), TipoBandeja.ENTRADA);
        const soloLectura: IConsultaBandejas = gestor;

        expect(new EstadisticasCorreos(soloLectura).totalNoLeidos(TipoBandeja.ENTRADA)).toBe(1);
    });

    // Con el contrato de lectura no se puede borrar. Lo comprueba "npm run check".
    it("con IConsultaBandejas no se puede eliminar un correo", () => {
        const soloLectura: IConsultaBandejas = new GestorBandejas();
        const intentarBorrar = () => {
            // @ts-expect-error IConsultaBandejas no tiene eliminar
            return soloLectura.eliminar("C-1");
        };

        expect(intentarBorrar).toBeTypeOf("function");
    });
});

describe("D · Inversión de dependencias: depender de interfaces y recibirlas desde afuera", () => {
    // El servicio recibe el gestor, el validador y los buzones por el constructor.
    it("ServicioEnvio recibe sus dependencias como interfaces", () => {
        const buzonIvan: IGestorBandejas = new GestorBandejas();
        const buzonMariano: IGestorBandejas = new GestorBandejas();
        const validador: IValidadorCorreo = new ValidadorCorreo();
        const servicio = new ServicioEnvio(buzonIvan, validador, new Map([["mariano@gmail.com", buzonMariano]]));

        servicio.enviar(new Correo(ivan, [mariano], "Hola", "texto"));

        expect(buzonIvan.cantidad(TipoBandeja.ENVIADOS)).toBe(1);
        expect(buzonMariano.cantidad(TipoBandeja.ENTRADA)).toBe(1);
    });

    // El servicio no crea su validador: si no se lo pasan, no compila.
    it("sin validador no se puede crear el servicio", () => {
        const sinValidador = () => {
            // @ts-expect-error falta el validador
            return new ServicioEnvio(new GestorBandejas());
        };

        expect(sinValidador).toBeTypeOf("function");
    });
});
