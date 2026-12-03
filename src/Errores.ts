// Errores propios del sistema.
// [Herencia entre clases] ErrorValidacion extends ErrorCorreo extends Error.
// Cada constructor llama a super(...) para que el padre guarde el mensaje.
// [Polimorfismo] quien espera un ErrorCorreo también atrapa un ErrorValidacion.

export class ErrorCorreo extends Error {
    constructor(mensaje: string) {
        super(mensaje);            // el constructor de Error guarda el mensaje
        this.name = "ErrorCorreo";
    }
}

// Se lanza cuando un correo no cumple las reglas para enviarse.
export class ErrorValidacion extends ErrorCorreo {
    constructor(motivo: string) {
        super(motivo);             // llama al constructor de ErrorCorreo
        this.name = "ErrorValidacion";
    }
}
