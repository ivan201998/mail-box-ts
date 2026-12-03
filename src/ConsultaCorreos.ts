import { ConsultaBase } from "./ConsultaBase";
import { Correo } from "./Correo";
import { IConsultaBandejas } from "./IConsultaBandejas";
import { TipoBandeja } from "./TipoBandeja";

// RF-08: consulta el estado de lectura de los correos de una bandeja (solo lectura).
// [SOLID · S] solo consulta leídos; la búsqueda de texto es de BuscadorCorreos.
// [SOLID · D] depende del contrato IConsultaBandejas, no de GestorBandejas.
// [Herencia] hereda "bandejas" de ConsultaBase.

export class ConsultaCorreos extends ConsultaBase {

    constructor(bandejas: IConsultaBandejas) {
        super(bandejas);   // llama al constructor de ConsultaBase
    }

    // Los correos no leídos de una bandeja.
    noLeidos(bandeja: TipoBandeja): Correo[] {
        return this.bandejas.obtener(bandeja).filter(correo => !correo.estaLeido());
    }
}
