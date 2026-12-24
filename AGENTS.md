# Agentes de Natural Biovital

Los agentes viven en `.claude/agents/`. Vienen de ECC (licencia MIT, copia en `.claude/LICENSE-ECC`) y están adaptados a esta tienda. El contexto y las reglas del proyecto están en `CLAUDE.md`.

## Qué agente usar

| Necesitas | Agente | Entrega |
|---|---|---|
| Decidir cómo se construye algo grande | `architect` | Opciones, ventajas, riesgos y decisión |
| Convertir una idea en pasos | `planner` | Plan por fases |
| Bajar una función a archivos concretos | `code-architect` | Archivos, datos y orden de construcción |
| Diseñar o revisar la base de datos | `database-reviewer` | Esquema, índices y permisos |
| Revisar un cambio de código | `code-reviewer` | Errores por gravedad |
| Revisar seguridad | `security-reviewer` | Vulnerabilidades y arreglos |
| Probar la compra completa | `e2e-runner` | Pruebas en navegador |
| Mejorar la velocidad | `performance-optimizer` | Mediciones y arreglos |
| Revisar accesibilidad | `a11y-architect` | Fallas WCAG 2.2 y arreglos |
| Mejorar la posición en buscadores | `seo-specialist` | Auditoría y cambios |
| Preparar campañas y textos | `marketing-agent` | Mensajes, publicaciones y calendario |

## Orden para una función nueva

1. `architect`, si cambia la estructura o agrega un servicio.
2. `planner` y luego `code-architect`.
3. Construcción, con `database-reviewer` si toca datos.
4. `code-reviewer`, y también `security-reviewer` si toca pagos, datos personales o acceso.
5. `e2e-runner` antes de publicar.

Un cambio pequeño de texto o estilo no necesita agentes.
