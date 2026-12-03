import { Correo } from "./Correo";
import { IConsultaBandejas } from "./IConsultaBandejas";
import { TipoBandeja } from "./TipoBandeja";

// Clase base ABSTRACTA de las clases que solo consultan las bandejas
// (BuscadorCorreos, ConsultaCorreos, EstadisticasCorreos y VistaFavoritos).
// Antes las cuatro repetían el mismo atributo y el mismo constructor; ahora está una sola vez acá.
//
// - abstract: no se puede crear con new, solo heredar de ella.
// - protected: las clases hijas pueden usar "bandejas", "bandejasQueMira" y "correosVisibles",
//   pero desde afuera no se ven.
// [Herencia] cada hija hace "extends ConsultaBase" y llama a super(bandejas).
// [SOLID · D] depende del contrato IConsultaBandejas, no de GestorBandejas.

export abstract class ConsultaBase {
    protected readonly bandejas: IConsultaBandejas;

    constructor(bandejas: IConsultaBandejas) {
        this.bandejas = bandejas;
    }

    // Qué bandejas mira la consulta. Por defecto, solo la Entrada.
    // [Polimorfismo dinámico] una hija puede sobrescribirlo con override (VistaFavoritos lo hace).
    protected bandejasQueMira(): TipoBandeja[] {
        return [TipoBandeja.ENTRADA];
    }

    // Junta los correos de las bandejas que mira la consulta.
    // [Asociación tardía] llama a bandejasQueMira() sin saber qué hija es:
    // al ejecutar se usa la versión del objeto real (la de la hija, si la sobrescribió).
    protected correosVisibles(): Correo[] {
        return this.bandejasQueMira().flatMap(bandeja => this.bandejas.obtener(bandeja));
    }
}
