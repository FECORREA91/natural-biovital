# Natural Biovital

Tienda en línea de una tienda naturista de Bogotá: suplementos, vitaminas y cuidado personal. Responde en español, claro y breve.

@AGENTS.md

## Estado

- Tienda real, sin servidor. El pedido se arma en la página y el cliente lo envía por WhatsApp; no hay cobros en línea.
- Mientras `TIENDA.whatsapp` esté vacío no se reciben pedidos, y la página conserva `noindex`. Quita `noindex` al lanzar.
- Catálogo y precios de la lista 2026. El mínimo de 6 unidades para el precio por mayor está por confirmar.
- Las 22 promociones de `TIENDA.promos` son de ejemplo, al precio por mayor. El dueño debe confirmarlas, con su fecha límite (`promoHasta`), antes de lanzar.
- Falta definir: WhatsApp, tarifas de envío, promociones reales, registros Invima, fotos faltantes y políticas de cambios y de datos.

## Archivos

- `index.html`: toda la tienda (diseño, páginas y carrito). La configuración está en `TIENDA`; los banners de la portada, en `BANNERS`.
- `catalogo.js`: productos y precios. Se genera; no se edita a mano.
- `herramientas/catalogo.mjs`: convierte el PDF de precios en `catalogo.js`. Ahí se corrigen nombres, categorías y exclusiones.
- `herramientas/fotos.json`: relaciona `nombre|presentación|marca` con su foto en `img/p/`. Si cambias un nombre, cámbialo también ahí.
- `img/p/`: fotos recortadas del catálogo 2026 del cliente. Los productos sin foto usan una ilustración.
- `img/banner/`: las 15 fotos grandes del carrusel y de su página de producto.
- `fuente/`: la letra Gabarito y su licencia (OFL).
- `catalogo-revisar.csv`: filas sin publicar y su motivo. No va a git.
- `.claude/`: agentes, skills y reglas. No va a git.

## Comandos

```bash
# Actualizar el catálogo con una lista nueva
npm install --no-save pdfjs-dist@4
node herramientas/catalogo.mjs "ruta/lista.pdf"
```

La página se abre directamente en el navegador; no se compila.

## Reglas que no se rompen

- Lee `.claude/rules/sitio-web.md` antes de tocar la página.
- No publiques afirmaciones de que un producto cura, trata o previene enfermedades.
- No vuelvas a publicar los productos excluidos sin que el dueño lo confirme.
- No inventes precios, existencias, reseñas ni registros Invima.
- No subas `.env`, tokens ni datos de clientes. No muestres el contenido de `.env`.
- Commit, push y publicación solo cuando el usuario lo pida.
- Después de cambiar la página, prueba la compra completa y revisa 375, 768 y 1440 px.
