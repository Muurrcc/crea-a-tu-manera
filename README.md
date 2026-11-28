# Crea a tu manera

Web de **Crea a tu manera**: tienda de material artístico inclusivo y espacio de talleres creativos para niños, niñas y familias.

> No solo compras creatividad. La vives.

## Estructura

- `index.html`: cabecera, pie y contenedor principal.
- `css/styles.css`: diseño, paleta de colores y adaptación a móvil.
- `js/data.js`: catálogo de productos, categorías, talleres y bonos (editable).
- `js/art.js`: ilustraciones originales en SVG (acuarelas, pinceladas y materiales).
- `js/app.js`: navegación entre páginas, tienda, carrito, buscador, filtros y formularios.

Sin dependencias ni compilación: se abre `index.html` o se sirve con cualquier servidor estático.

## Próximas integraciones

Los puntos para conectar servicios están marcados en `js/app.js`:

- Pasarela de pago y gestión de pedidos (`Cart` y botón de finalizar compra).
- Sistema de reservas, contacto y newsletter (`onSubmit`).
- Inventario y base de datos (sustituir los arrays de `js/data.js` por una API).
