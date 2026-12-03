// Vista de SOLO LECTURA de un contacto: tiene los getters, pero no los setters.
// La agenda devuelve contactos con este tipo, así nadie puede cambiar un email
// desde afuera y saltearse el control de duplicados.
// [Doble encapsulamiento] el contacto se protege a sí mismo y la agenda protege a sus contactos.
export interface IContactoLectura {
    getNombre(): string;
    getEmail(): string;
    getDominio(): string;
    toString(): string;
}
