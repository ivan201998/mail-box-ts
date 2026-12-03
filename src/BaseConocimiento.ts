import { Correo } from "./Correo";

// [Paradigma lógico] simulado en TypeScript (como vimos en AE3 con Prolog).
// TypeScript no trae un motor lógico, así que acá se arma a mano:
//   - Hecho: algo que es verdad.                    envio(ivan, mariano).
//   - Regla: es verdad si se cumplen otros hechos.  seComunican(X, Y) :- envio(X, Y) ; envio(Y, X).
//   - Consulta: una pregunta a la base. Si tiene una variable, devuelve TODAS las respuestas.
// Mundo cerrado: lo que no está en la base (ni se puede deducir) es falso.
// No modifica ningún correo: solo los lee para armar los hechos.

// Un hecho envio(de, para): "de" le mandó un correo a "para" (por email).
export type Envio = { de: string; para: string };

export class BaseConocimiento {
    private readonly hechos: Envio[];

    // Carga los hechos: un correo a 2 destinatarios da 2 hechos envio.
    constructor(correos: Correo[]) {
        this.hechos = correos.flatMap(correo =>
            correo.getDestinatarios().map(destinatario => ({
                de: correo.getRemitente().getEmail(),
                para: destinatario.getEmail()
            })));
    }

    // Consulta general. El dato que no se pasa funciona como una VARIABLE:
    //   consultar({ de: "ivan" })  equivale a  ?- envio(ivan, X).
    //   consultar({})              equivale a  ?- envio(X, Y).
    consultar(patron: Partial<Envio>): Envio[] {
        return this.hechos.filter(hecho =>
            (patron.de === undefined || hecho.de === patron.de) &&
            (patron.para === undefined || hecho.para === patron.para));
    }

    // Consulta cerrada (sin variables): ?- envio(ivan, mariano).  -> verdadero o falso
    envio(de: string, para: string): boolean {
        return this.consultar({ de, para }).length > 0;
    }

    // Consulta con variable: ?- envio(ivan, X).  -> todas las X, sin repetir
    destinatariosDe(de: string): string[] {
        return [...new Set(this.consultar({ de }).map(hecho => hecho.para))];
    }

    // Regla: seComunican(X, Y) :- envio(X, Y) ; envio(Y, X).
    seComunican(x: string, y: string): boolean {
        return this.envio(x, y) || this.envio(y, x);
    }

    // Regla recursiva:
    //   alcanza(X, Z) :- envio(X, Z).
    //   alcanza(X, Z) :- envio(X, Y), alcanza(Y, Z).
    // Backtracking: prueba cada Y posible y, si por uno no llega, sigue con el siguiente.
    // "visitados" evita dar vueltas para siempre si hay un ciclo (ivan -> mariano -> ivan).
    alcanza(x: string, z: string, visitados: Set<string> = new Set()): boolean {
        if (this.envio(x, z)) {
            return true;
        }
        visitados.add(x);
        return this.destinatariosDe(x)
            .filter(y => !visitados.has(y))
            .some(y => this.alcanza(y, z, visitados));
    }
}