import { Correo } from "./Correo";

// Una regla de validación es una FUNCIÓN: recibe un correo y devuelve
// el motivo por el que no se puede enviar, o undefined si la regla se cumple.
// Es la misma idea que los predicados de los filtros.
export type ReglaValidacion = (correo: Correo) => string | undefined;

export const tieneAsunto: ReglaValidacion = (correo) =>
    correo.getAsunto().trim() === "" ? "El correo no tiene asunto" : undefined;

export const tieneDestinatarios: ReglaValidacion = (correo) =>
    correo.getDestinatarios().length === 0 ? "El correo no tiene destinatarios" : undefined;

// Las reglas que usa el validador si no se le pasa otra lista. El orden importa:
// se informa el motivo de la primera regla que no se cumple.
export const REGLAS_BASICAS: ReglaValidacion[] = [tieneAsunto, tieneDestinatarios];
