import { Correo } from "./Correo";
import { ErrorValidacion } from "./Errores";
import { IGestorBandejas } from "./IGestorBandejas";
import { IValidadorCorreo } from "./IValidadorCorreo";
import { TipoBandeja } from "./TipoBandeja";

// RF-02: envío SIMULADO de correos (no se conecta a ningún servidor).
// Antes de enviar le pregunta al validador si el correo es válido.
// El correo enviado queda en ENVIADOS; si venía de BORRADORES, sale de esa bandeja.
// Después entrega una copia en la Entrada de cada destinatario que tenga buzón.
//
// [SOLID · D] depende de contratos: IGestorBandejas y IValidadorCorreo, no de las clases concretas.
// No crea ninguna dependencia por su cuenta: quien arma el sistema le pasa el gestor y el validador
// por el constructor (inyección de dependencias). Esta clase ni siquiera importa ValidadorCorreo.

export class ServicioEnvio {
    private gestor: IGestorBandejas;
    private validador: IValidadorCorreo;
    private buzones: Map<string, IGestorBandejas>;

    constructor(
        gestor: IGestorBandejas,
        validador: IValidadorCorreo,
        buzones: Map<string, IGestorBandejas> = new Map()
    ) {
        this.gestor = gestor;
        this.validador = validador;
        this.buzones = buzones;
    }

    // Enviar son tres pasos: validar, guardar en Enviados y entregar.
    enviar(correo: Correo): void {
        this.validar(correo);
        this.guardarEnEnviados(correo);
        this.entregar(correo);
    }

    // Si el correo no se puede enviar, tira un ErrorValidacion con el motivo.
    private validar(correo: Correo): void {
        const motivo = this.validador.motivoInvalido(correo);

        if (motivo !== undefined) {
            throw new ErrorValidacion(motivo);
        }
    }

    // Si era un borrador lo mueve a Enviados; si era nuevo lo agrega.
    private guardarEnEnviados(correo: Correo): void {
        if (this.gestor.bandejaDe(correo.getId()) === TipoBandeja.BORRADORES) {
            this.gestor.mover(correo.getId(), TipoBandeja.ENVIADOS);   // sale de Borradores
        } else {
            this.gestor.agregar(correo, TipoBandeja.ENVIADOS);
        }
    }

    // Pone una copia del correo en la Entrada de cada destinatario que tenga buzón.
    private entregar(correo: Correo): void {
        correo.getDestinatarios()
            .map(destinatario => this.buzones.get(destinatario.getEmail()))
            .filter(buzon => buzon !== undefined)
            .forEach(buzon => buzon!.agregar(correo.copiar(), TipoBandeja.ENTRADA));
    }
}
