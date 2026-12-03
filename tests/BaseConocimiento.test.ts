import { describe, it, expect } from "vitest";
import { Contacto } from "../src/Contacto";
import { Correo } from "../src/Correo";
import { BaseConocimiento } from "../src/BaseConocimiento";

const ivan = new Contacto("Ivan", "ivan@ucp.edu.ar");
const mariano = new Contacto("Mariano", "mariano@gmail.com");
const pepe = new Contacto("Pepe", "pepe@ucp.edu.ar");
const ana = new Contacto("Ana", "ana@gmail.com");

// Hechos que salen de estos correos:
//   envio(ivan, mariano).  envio(ivan, pepe).  envio(mariano, ana).  envio(mariano, ivan).
const base = new BaseConocimiento([
    new Correo(ivan, [mariano, pepe], "Reunión", "El lunes"),
    new Correo(mariano, [ana], "Apuntes", "Te los paso"),
    new Correo(mariano, [ivan], "Re: Reunión", "Dale")
]);

describe("BaseConocimiento (paradigma lógico)", () => {
    it("hecho: ?- envio(ivan, mariano). es verdadero", () => {
        expect(base.envio("ivan@ucp.edu.ar", "mariano@gmail.com")).toBe(true);
    });

    it("mundo cerrado: lo que no está en la base es falso", () => {
        // Nadie cargó envio(pepe, ivan), así que la respuesta es no.
        expect(base.envio("pepe@ucp.edu.ar", "ivan@ucp.edu.ar")).toBe(false);
    });

    it("consulta con variable: ?- envio(ivan, X). devuelve todas las X", () => {
        expect(base.destinatariosDe("ivan@ucp.edu.ar"))
            .toEqual(["mariano@gmail.com", "pepe@ucp.edu.ar"]);
    });

    it("consulta con dos variables: ?- envio(X, Y). devuelve todos los hechos", () => {
        expect(base.consultar({}).length).toBe(4);
    });

    it("regla: seComunican vale en los dos sentidos", () => {
        // envio(ivan, pepe) existe, así que también seComunican(pepe, ivan).
        expect(base.seComunican("pepe@ucp.edu.ar", "ivan@ucp.edu.ar")).toBe(true);
        expect(base.seComunican("pepe@ucp.edu.ar", "ana@gmail.com")).toBe(false);
    });

    it("regla recursiva: Ivan alcanza a Ana a través de Mariano", () => {
        // envio(ivan, mariano), envio(mariano, ana)  =>  alcanza(ivan, ana)
        expect(base.alcanza("ivan@ucp.edu.ar", "ana@gmail.com")).toBe(true);
        // Ana no le escribió a nadie: no alcanza a Ivan (y el ciclo ivan <-> mariano no la cuelga).
        expect(base.alcanza("ana@gmail.com", "ivan@ucp.edu.ar")).toBe(false);
    });
});