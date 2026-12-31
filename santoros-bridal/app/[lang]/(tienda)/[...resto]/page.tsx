import { notFound } from 'next/navigation';

/** Cualquier dirección desconocida muestra la página 404 de la tienda, en su idioma. */
export default function Resto() {
  notFound();
}
