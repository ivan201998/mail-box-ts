import { Correo } from "./Correo";
import { IValidadorCorreo } from "./IValidadorCorreo";
import { REGLAS_BASICAS, ReglaValidacion } from "./ReglasValidacion";

// RF-01 / RF-02: decide si un correo se puede enviar.
// [SOLID · S] Correo solo guarda sus datos; la regla de validación vive acá.
// [SOLID · O] las reglas son funciones en una lista: para agregar una regla nueva
//             se pasa otra lista, sin modificar esta clase.
// [SOLID · D] cumple el contrato IValidadorCorreo.

export class ValidadorCorreo implements IValidadorCorreo {
    private readonly reglas: ReglaValidacion[];

    constructor(reglas: ReglaValidacion[] = REGLAS_BASICAS) {
        this.reglas = [...reglas];
    }

    // Devuelve el motivo de la primera regla que no se cumple, o undefined si se cumplen todas.
    motivoInvalido(correo: Correo): string | undefined {
        return this.reglas
            .map(regla => regla(correo))
            .find(motivo => motivo !== undefined);
    }

    esValido(correo: Correo): boolean {
        return this.motivoInvalido(correo) === undefined;
    }
}
