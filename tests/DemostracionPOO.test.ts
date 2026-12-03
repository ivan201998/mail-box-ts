import { describe, it, expect } from "vitest";
import { Contacto } from "../src/Contacto";
import { AgendaContactos } from "../src/AgendaContactos";
import { Correo } from "../src/Correo";
import { GestorBandejas } from "../src/GestorBandejas";
import { TipoBandeja } from "../src/TipoBandeja";
import { ConsultaBase } from "../src/ConsultaBase";
import { BuscadorCorreos } from "../src/BuscadorCorreos";
import { ConsultaCorreos } from "../src/ConsultaCorreos";
import { EstadisticasCorreos } from "../src/EstadisticasCorreos";
import { VistaFavoritos } from "../src/VistaFavoritos";
import { ErrorCorreo, ErrorValidacion } from "../src/Errores";

// DEMOSTRACIÓN 1 · Los principios de la programación orientada a objetos.
// Cada "describe" es un tema y cada "it" muestra un ejemplo del proyecto.

const ivan = new Contacto("Ivan Cabrera", "ivan@ucp.edu.ar");
const mariano = new Contacto("Mariano Vega", "mariano@gmail.com");

describe("1. Clase, objeto e identidad", () => {
    // La clase es el molde; cada new crea un objeto distinto, con su propio id.
    it("dos correos con los mismos datos son dos objetos distintos", () => {
        const primero = new Correo(mariano, [ivan], "Hola", "texto");
        const segundo = new Correo(mariano, [ivan], "Hola", "texto");

        expect(primero.getAsunto()).toBe(segundo.getAsunto());   // mismo estado
        expect(primero.getId()).not.toBe(segundo.getId());       // distinta identidad
    });
});

describe("2. Encapsulamiento", () => {
    // El estado es privado: se cambia pidiéndoselo al objeto con un mensaje.
    it("el correo cambia su estado solo con sus métodos", () => {
        const correo = new Correo(mariano, [ivan], "Hola", "texto");

        correo.marcarLeido();

        expect(correo.estaLeido()).toBe(true);
    });

    // getDestinatarios devuelve una copia: lo de afuera no cambia lo de adentro.
    it("modificar la lista devuelta no cambia el correo", () => {
        const correo = new Correo(mariano, [ivan], "Hola", "texto");

        correo.getDestinatarios().pop();

        expect(correo.getDestinatarios()).toHaveLength(1);
    });
});

describe("3. Doble encapsulamiento (get y set también desde adentro)", () => {
    // El constructor usa setEmail, así que valida igual que al modificar.
    it("al crear un contacto, el email pasa por setEmail y se valida", () => {
        expect(() => new Contacto("Ana", "ana-sin-arroba")).toThrow();
    });

    // La agenda busca con getEmail y cambia con setNombre y setEmail.
    it("al modificar desde la agenda, el email también se valida", () => {
        const agenda = new AgendaContactos();
        agenda.agregar("Ana López", "ana@gmail.com");

        expect(() => agenda.modificar("ana@gmail.com", "Ana López", "ana-sin-arroba")).toThrow();
        expect(agenda.buscar("ana@gmail.com")?.getNombre()).toBe("Ana López");
    });

    // toString arma el texto con los getters, no con los atributos.
    it("toString usa getNombre y getEmail", () => {
        expect(ivan.toString()).toBe("Ivan Cabrera <ivan@ucp.edu.ar>");
    });
});

describe("4. Relaciones entre clases", () => {
    // Asociación: el correo TIENE UN remitente (una referencia estable).
    it("asociación: el correo conoce a su remitente", () => {
        const correo = new Correo(mariano, [ivan], "Hola", "texto");

        expect(correo.getRemitente()).toBe(mariano);
    });

    // Agregación: el gestor recibe correos que se crearon afuera y siguen existiendo solos.
    it("agregación: el correo existe antes de entrar al gestor", () => {
        const gestor = new GestorBandejas();
        const correo = new Correo(mariano, [ivan], "Hola", "texto");   // se crea afuera

        gestor.agregar(correo, TipoBandeja.ENTRADA);

        expect(gestor.obtener(TipoBandeja.ENTRADA)).toContain(correo);
    });
});

describe("5. Herencia (\"es un\")", () => {
    // Las cuatro consultas SON UNA ConsultaBase.
    it("las cuatro consultas heredan de ConsultaBase", () => {
        const gestor = new GestorBandejas();

        expect(new BuscadorCorreos(gestor)).toBeInstanceOf(ConsultaBase);
        expect(new ConsultaCorreos(gestor)).toBeInstanceOf(ConsultaBase);
        expect(new EstadisticasCorreos(gestor)).toBeInstanceOf(ConsultaBase);
        expect(new VistaFavoritos(gestor)).toBeInstanceOf(ConsultaBase);
    });

    // ErrorValidacion ES UN ErrorCorreo, que ES UN Error.
    it("los errores forman una cadena de herencia", () => {
        const error = new ErrorValidacion("El correo no tiene asunto");

        expect(error).toBeInstanceOf(ErrorCorreo);
        expect(error).toBeInstanceOf(Error);
        expect(error.message).toBe("El correo no tiene asunto");   // super(mensaje) lo guardó
    });

    // Clase abstracta: no se puede crear con new. Lo comprueba "npm run check".
    it("ConsultaBase es abstracta: no se puede instanciar", () => {
        const crearDirecto = () => {
            // @ts-expect-error no se puede instanciar una clase abstracta
            return new ConsultaBase(new GestorBandejas());
        };

        expect(crearDirecto).toBeTypeOf("function");
    });
});

describe("6. Polimorfismo", () => {
    // Dinámico: VistaFavoritos sobrescribe bandejasQueMira (override).
    // correosVisibles() está en el padre y usa la versión del objeto real (asociación tardía).
    it("dinámico: el mismo código del padre da resultados distintos según la hija", () => {
        const gestor = new GestorBandejas();
        const recibido = new Correo(mariano, [ivan], "Examen parcial", "texto");
        const enviado = new Correo(ivan, [mariano], "Examen final", "texto");
        gestor.agregar(recibido, TipoBandeja.ENTRADA);
        gestor.agregar(enviado, TipoBandeja.ENVIADOS);
        recibido.marcarFavorito();
        enviado.marcarFavorito();

        // BuscadorCorreos no sobrescribe nada: mira solo la Entrada.
        expect(new BuscadorCorreos(gestor).buscar("examen")).toEqual([recibido]);
        // VistaFavoritos sobrescribe: mira todas las bandejas menos Eliminados.
        expect(new VistaFavoritos(gestor).obtener()).toEqual([recibido, enviado]);
    });

    // Estático: sobrecarga. El mismo método con dos firmas; se elige al compilar.
    it("estático: agregar acepta un contacto o un nombre y un email", () => {
        const agenda = new AgendaContactos();

        agenda.agregar(new Contacto("Ana López", "ana@gmail.com"));   // firma 1
        agenda.agregar("Pepe Gómez", "pepe@ucp.edu.ar");             // firma 2

        expect(agenda.cantidad()).toBe(2);
    });
});
