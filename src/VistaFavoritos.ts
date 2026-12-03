import { ConsultaBase } from "./ConsultaBase";
import { Correo } from "./Correo";
import { Filtro } from "./Filtro";
import { IConsultaBandejas } from "./IConsultaBandejas";
import { TipoBandeja } from "./TipoBandeja";

// RF-09: vista de los correos favoritos de todas las bandejas.

// [SOLID · D] depende del contrato de solo lectura IConsultaBandejas.
// [Herencia] hereda "bandejas" de ConsultaBase.

export class VistaFavoritos extends ConsultaBase {

    constructor(bandejas: IConsultaBandejas) {
        super(bandejas);   // llama al constructor de ConsultaBase
    }

    // [Polimorfismo dinámico · sobrescritura] redefine el método de ConsultaBase con la misma firma:
    // los favoritos se buscan en todas las bandejas menos en Eliminados.
    protected override bandejasQueMira(): TipoBandeja[] {
        return Object.values(TipoBandeja).filter(bandeja => bandeja !== TipoBandeja.ELIMINADOS);
    }

    // correosVisibles() es de ConsultaBase, pero usa el bandejasQueMira() de esta clase (asociación tardía).
    obtener(): Correo[] {
        return this.correosVisibles().filter(correo => correo.esFavorito());
    }

    // Combina la vista con un filtro (RF-05).
    obtenerFiltrados(filtro: Filtro): Correo[] {
        return filtro.aplicar(this.obtener());
    }
}
