import {ROUTES} from "./routes";

/**
 * Configuración de enlaces y datos de contacto
 * ESP-09 - Estructura y especificación del Footer 
 */

/**Datos del sitio web */
export const SITE = {
    name: "El ChiltePinche",
    seal: "Sabor Norteño",
    tagline: "Honrando el fuego de leña y las auténticas tradicionales culinarias de Sonora, Sinaloa, Chihuahua y Nuevo León.",
    /**Datos de contacto y redes sociales */
    contact: {
        email: "contacto@elchiltepinche.mx",
        location: "Hermosillo, Sonora, México",
        instagram: {
            handle: "@elchiltepinche",
            url: "https://www.instagram.com/elchiltepinche/"
        },
    },
    /**Enlaces de la comlumna "Explora" del footer */
    footerLinks: [
        {label: "Recetas Tradicionales", href: ROUTES.recipes},
        {label: "Categorías", href: ROUTES.categories},
        {label: "Mi Recetario", href: ROUTES.cookbook},
    ],
} as const;
