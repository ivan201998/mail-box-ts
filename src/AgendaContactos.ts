import { Contacto } from './Contacto';
import { IContactoLectura } from './IContactoLectura';

// RF-03: agenda de contactos (alta, consulta, modificación y baja).
// [Doble encapsulamiento] hacia afuera devuelve contactos de solo lectura (IContactoLectura):
// para cambiar un contacto hay que pasar por modificar, que controla los duplicados.

export class AgendaContactos {
    private contactos: Contacto[] = [];

    // [Polimorfismo estático · sobrecarga] el mismo método con dos firmas.
    // TypeScript elige cuál usar al compilar, según los parámetros.
    agregar(contacto: Contacto): void;
    agregar(nombre: string, email: string): void;
    agregar(contactoONombre: Contacto | string, email?: string): void {

        const contacto = typeof contactoONombre === "string"
            ? new Contacto(contactoONombre, email ?? "")
            : contactoONombre;

        if (this.existe(contacto.getEmail())) {
            throw new Error("Ya existe un contacto con el email " + contacto.getEmail());
        }

        this.contactos.push(contacto);

    }

    // Devuelve el contacto (de solo lectura) o undefined si no existe.
    buscar(email: string): IContactoLectura | undefined {

        return this.encontrar(email);

    }

    existe(email: string): boolean {

        return this.encontrar(email) !== undefined;

    }

    // Devuelve una COPIA de la lista, con contactos de solo lectura.
    listar(): IContactoLectura[] {

        return [...this.contactos];

    }

    cantidad(): number {

        return this.contactos.length;

    }

    // Los dominios de los contactos, cada uno una sola vez (ej: ["ucp.edu.ar", "gmail.com"]).
    // [Set] un Set no admite repetidos: si dos contactos son de "ucp.edu.ar", el dominio queda una vez.
    dominios(): string[] {

        const sinRepetir = new Set(this.contactos.map(contacto => contacto.getDominio()));

        return [...sinRepetir];

    }

    // Cambia nombre y/o email de un contacto. Si el nuevo email ya lo usa otro contacto, lo rechaza.
    modificar(emailActual: string, nuevoNombre: string, nuevoEmail: string): void {

        const contacto = this.exigirContacto(emailActual);

        const otro = this.encontrar(nuevoEmail);

        if (otro !== undefined && otro !== contacto) {
            throw new Error("Ya existe un contacto con el email " + nuevoEmail);
        }

        // Si el nombre o el email son inválidos lanzan error antes de cambiar nada.
        // Primero validamos todo creando un Contacto de prueba, así no queda a medio modificar.
        new Contacto(nuevoNombre, nuevoEmail);

        contacto.setNombre(nuevoNombre);
        contacto.setEmail(nuevoEmail);

    }

    // Devuelve true si lo eliminó, false si no existía.
    eliminar(email: string): boolean {

        const contacto = this.encontrar(email);

        if (contacto === undefined) {
            return false;
        }

        this.contactos = this.contactos.filter(c => c !== contacto);

        return true;

    }

    // Búsqueda interna: devuelve el Contacto completo, con setters, solo para uso de la agenda.
    private encontrar(email: string): Contacto | undefined {

        const buscado = email.trim().toLowerCase();

        return this.contactos.find(contacto => contacto.getEmail() === buscado);

    }

    // Busca un contacto por email; si no existe tira un error.
    private exigirContacto(email: string): Contacto {

        const contacto = this.encontrar(email);

        if (contacto === undefined) {
            throw new Error("No existe un contacto con el email " + email);
        }

        return contacto;

    }

}
