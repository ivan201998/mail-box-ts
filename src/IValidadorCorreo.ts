import { Correo } from "./Correo";

// Contrato de cualquier validador de correos.
// [SOLID · D] ServicioEnvio depende de este contrato, no de la clase concreta ValidadorCorreo.
// [SOLID · L] cualquier objeto que lo cumpla puede reemplazar a ValidadorCorreo.
export interface IValidadorCorreo {
    motivoInvalido(correo: Correo): string | undefined;
    esValido(correo: Correo): boolean;
}
