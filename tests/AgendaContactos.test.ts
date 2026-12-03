import { describe, it, expect } from 'vitest';
import { AgendaContactos } from '../src/AgendaContactos';
import { Contacto } from '../src/Contacto';
import { Correo } from '../src/Correo';

describe("AgendaContactos", () => {
    it("agrega y consulta un contacto", () => {
        const agenda = new AgendaContactos();
        const victoria = new Contacto("Victoria", "victoria@ucp.edu.ar");
        agenda.agregar(victoria);

        expect(agenda.cantidad()).toBe(1);
        expect(agenda.buscar("victoria@ucp.edu.ar")).toBe(victoria);
    });

    it("no permite contactos duplicados por email", () => {
        const agenda = new AgendaContactos();
        agenda.agregar(new Contacto("Victoria", "victoria@ucp.edu.ar"));

        expect(() => agenda.agregar(new Contacto("Otra Victoria", "VICTORIA@ucp.edu.ar"))).toThrow();
        expect(agenda.cantidad()).toBe(1);
    });

    it("modifica un contacto existente", () => {
        const agenda = new AgendaContactos();
        agenda.agregar(new Contacto("Victoria", "victoria@ucp.edu.ar"));

        agenda.modificar("victoria@ucp.edu.ar", "Victoria Ruiz", "victoriaruiz@ucp.edu.ar");

        expect(agenda.buscar("victoriaruiz@ucp.edu.ar")?.getNombre()).toBe("Victoria Ruiz");
    });

    it("elimina un contacto", () => {
        const agenda = new AgendaContactos();
        agenda.agregar(new Contacto("Victoria", "victoria@ucp.edu.ar"));

        expect(agenda.eliminar("victoria@ucp.edu.ar")).toBe(true);
        expect(agenda.cantidad()).toBe(0);
    });

    it("eliminar un contacto no elimina los correos históricos que lo referencian", () => {
        const agenda = new AgendaContactos();
        const victoria = new Contacto("Victoria", "victoria@ucp.edu.ar");
        agenda.agregar(victoria);
        const correo = new Correo(new Contacto("Manuel", "manuel@ucp.edu.ar"), [victoria], "Hola", "texto");

        agenda.eliminar("victoria@ucp.edu.ar");

        expect(correo.getDestinatarios()[0].getEmail()).toBe("victoria@ucp.edu.ar");
    });

    // Polimorfismo estático (sobrecarga): el mismo método con dos firmas.
    it("agregar también acepta nombre y email por separado", () => {
        const agenda = new AgendaContactos();
        agenda.agregar("Victoria", "victoria@ucp.edu.ar");

        expect(agenda.cantidad()).toBe(1);
        expect(agenda.buscar("victoria@ucp.edu.ar")?.getNombre()).toBe("Victoria");
    });

    // Doble encapsulamiento: lo que devuelve la agenda es de solo lectura.
    it("los contactos que devuelve la agenda no se pueden modificar desde afuera", () => {
        const agenda = new AgendaContactos();
        agenda.agregar(new Contacto("Victoria", "victoria@ucp.edu.ar"));
        const contacto = agenda.buscar("victoria@ucp.edu.ar")!;

        // Esto NO compila: setEmail no existe en un contacto de solo lectura.
        // Lo comprueba "npm run check": si setEmail fuera accesible, @ts-expect-error daría error.
        const intentarCambiar = () => {
            // @ts-expect-error la agenda no expone los setters del contacto
            contacto.setEmail("otro@ucp.edu.ar");
        };

        expect(intentarCambiar).toBeTypeOf("function");
        expect(contacto.getEmail()).toBe("victoria@ucp.edu.ar");
    });

    // Set: una colección que no admite repetidos.
    it("dominios devuelve cada dominio una sola vez", () => {
        const agenda = new AgendaContactos();
        agenda.agregar("Victoria", "victoria@ucp.edu.ar");
        agenda.agregar("Lucas", "lucas@ucp.edu.ar");
        agenda.agregar("Ana", "ana@gmail.com");

        expect(agenda.dominios()).toEqual(["ucp.edu.ar", "gmail.com"]);
    });

});
