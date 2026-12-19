<!-- impeccable:product-schema 1 -->

# LA CASITA — Catálogo y Cotizador de Manteles a Medida

## Platform
- **Plataforma:** `web` (enfoque **mobile-first**, ya que el enlace se comparte principalmente por WhatsApp y redes sociales, con experiencia completa también en escritorio).

## Stack
- **Tecnología:** Sitio web estático/liviano (stack delegado a recomendación técnica al momento de diseñar y construir; por ejemplo, Astro, Vite o Next.js estático).
- **Deploy / Hosting:** Hosting gratuito para sitios web (por ejemplo, Vercel o Netlify).
- **Gestión de datos (precios/stock):** Archivo de configuración simple o Google Sheet fácil de editar por Joaquina (formato definitivo aún por definir).

## Users
- **Compradores finales (principal):** Personas que buscan encargar un mantel a medida para su mesa (uso diario, reuniones, mesas festivas/Navidad) y quieren elegir la tela viendo los diseños reales y saber el precio final de su mantel sin tener que calcular metros de tela por su cuenta.
- **Dueña / vendedora (secundario):** **Joaquina Saenz Valiente** (LA CASITA), quien necesita compartir el catálogo por WhatsApp, recibir consultas ya pre-cotizadas con la tela y la medida de mesa elegida, y poder actualizar precios o disponibilidad de telas de forma sencilla.

## Product Purpose
- **Problema que resuelve:** Mostrar un catálogo en PDF estático obliga a las clientas a preguntar por WhatsApp cuánto sale el mantel para su mesa y a hacer cuentas a partir de un precio por metro que no les resulta intuitivo.
- **Trabajo principal (core job):** Permitir que cualquier persona explore el catálogo visual de telas de LA CASITA, elija la tela que le gusta, ingrese las medidas de su mesa y obtenga al instante un **precio estimado del mantel terminado**, para luego consultar o encargar directamente por WhatsApp (`15-3367-7830`) con esos datos ya claros.
- **No-objetivo explícito:** No mostrar un precio crudo "por metro" como foco principal; el valor está en traducir la medida de la mesa al costo del mantel terminado.

## Positioning
- **Propuesta de valor:** Catálogo interactivo de telas para manteles a medida con cotizador instantáneo según la medida de la mesa.
- **Atributos reales del producto (confirmados en el catálogo):**
  - Telas **100% poliéster** con **tratamiento antimanchas** (repelen líquidos y manchas).
  - **Ancho de tela: 1,50 metros** (restricción técnica real para el cálculo y confección de manteles).
  - Fácil lavado, se pueden planchar, resistentes para uso diario.
  - Cuidado clave: **no lavar con blanqueadores** (dañan el tratamiento antimanchas).

## Operating Context
- **Canal de descubrimiento y conversión:** Tráfico orgánico y directo vía WhatsApp (`15-3367-7830`, Argentina). El cierre de la venta / encargo se realiza por conversación directa de WhatsApp con Joaquina.
- **Escala del catálogo:** ~156 diseños de telas distribuidos en 13 páginas del catálogo PDF actual, agrupables por estilo/familia (lisos/linos, escoceses, rayas/toldos, geométricos/arlequín, botánicos/florales/aves/frutales y colección Navidad/Invierno).
- **Estado actual:** Proyecto greenfield (carpeta vacía, sin sitio previo publicado).

## Capabilities and Constraints
- **Restricción física de la tela:** Todas las telas tienen **1,50 m de ancho**, lo que condiciona qué medidas de mesa entran en un paño estándar y cómo se calcula la caída.
- **Formas de mesa soportadas:** Solo **rectangular y cuadrada** (Joaquina confirmó que no confecciona manteles redondos).
- **Fórmula de cálculo de precio (por definir):** Aún no está cerrada la fórmula exacta ni los valores vigentes. El sistema debe construirse con una **fórmula configurable** (por ejemplo: medidas de mesa + caída por lado, forma de mesa rectangular/cuadrada, precio base y costo de confección) para poder ajustarla fácilmente junto con Joaquina.
- **Origen de imágenes:** Las muestras de las ~156 telas se extraerán del PDF actual (`LA CASITA, catalogo para manteles.pdf`). Nota: revisar posibles duplicados menores en el PDF al procesarlo (por ejemplo, *Toldo Verde Seco* aparece en las páginas 4 y 5).
- **Actualización de precios y stock (por definir):** Debe resultar simple para una persona no técnica (archivo de datos estructurado o Google Sheet conectado/exportable).
- **Sin pagos online ni carrito complejo en v1:** El objetivo es cotizar y derivar la consulta/pedido a WhatsApp (no se definió pasarela de pagos ni envíos automatizados).

## Brand Commitments
- **Nombre de marca:** **LA CASITA**.
- **Contacto oficial:** Joaquina Saenz Valiente — WhatsApp `15-3367-7830`.
- **Identidad existente en el catálogo PDF:** Logo minimalista de casita con brote/hoja en su interior; frases de marca presentes en portada: *"Elegancia que acompaña cada momento."*, *"Calidad que se ve, se siente y dura"*, *"Diseños que visten tus momentos."*
- **Idioma y tono:** Español rioplatense/argentino, cercano, claro y práctico.

## Evidence on Hand
- **Catálogo PDF oficial (14 páginas):** Portada con marca, especificaciones técnicas, cuidados, contacto y 13 páginas × 12 muestras (~156 telas con nombre y foto de muestra).
- **Audio y brief de producto del dueño del proyecto:** Confirmación del flujo principal (elegir tela → ingresar medida de mesa → ver precio estimado del mantel → consultar por WhatsApp), fórmula configurable pendiente de definir con Joaquina, stack mobile-first con hosting gratuito y extracción de muestras desde el PDF.

## Product Principles
1. **Precio del mantel, no precio por metro:** La interfaz siempre traduce la medida de la mesa del cliente al valor estimado de su mantel terminado.
2. **Explorar ~156 telas sin abrumarse:** Con un catálogo grande, filtrar/buscar por estilo o categoría y ver bien cada estampado es esencial desde el celular.
3. **Cotización lista para WhatsApp:** El paso de "me gustó esta tela y me sirve el precio" a "escribirle a Joaquina" debe ser inmediato y llevar precargados la tela elegida y las medidas ingresadas.
4. **Fórmula y precios fáciles de mantener:** Las reglas de cálculo (caída, ancho de 1,50 m, precios, confección) y el stock deben vivir separados de la interfaz para que Joaquina pueda ajustarlos sin reescribir la página.
5. **Transparencia en cuidados y ancho:** Comunicar claramente que las telas son 100% poliéster antimanchas de 1,50 m de ancho y que no llevan blanqueador, evitando dudas repetidas por chat.
