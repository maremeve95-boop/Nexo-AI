# Nexo AI 1.2.0 — Live Knowledge & Game Preview (2026-11-24)

## Fecha y versión
- Se muestra la versión y fecha de actualización en el encabezado y la bienvenida.
- Las preguntas sobre cuándo se actualizó Nexo y qué versión está instalada se contestan localmente, sin gastar una llamada de IA.
- La fecha/hora del navegador sigue incluida en el contexto del modelo.

## Rapidez
- Catálogo de modelos con caché local de hasta 36 horas para resolver perfiles sin esperar una llamada a `listModels()` en cada inicio.
- Refresco en segundo plano y límite de 6,5 segundos para evitar que una consulta colgada bloquee el chat.
- Los motores de pago exigen una comprobación reciente de catálogo (máximo 3 minutos) antes de presentar consentimiento de tarifa.
- Contexto base reducido de 7.800 a 6.800 caracteres y selección de memoria más compacta.

## Juegos 2D y HTML
- Instrucciones de generación reforzadas para producir un `index.html` único y autocontenido con Canvas 2D, primer render inmediato, `requestAnimationFrame`, deltaTime, controles teclado/táctiles, objetivo, puntuación y reinicio.
- Presupuesto mayor para juegos, sujeto al guardia de créditos.
- Diagnóstico estático de estructura HTML, Canvas, bucle de dibujo y controles.
- Vista previa HTML en iframe aislado `sandbox="allow-scripts"`, sin `allow-same-origin`; captura errores JavaScript y avisa cuando el Canvas no dibuja.
- Los CSS y JavaScript locales del mismo ZIP de generación se enlazan cuando se puede identificar su nombre de archivo.

## Validación
- Sintaxis API y Service Worker.
- Scripts inline, IDs HTML, CSS, caché de modelos y firmas Puter.
- Prueba de diagnóstico para un juego 2D bueno, uno sin bucle y uno con documento incompleto.
- Prueba de integridad del ZIP.
- No se declara prueba real de proveedor Puter ni prueba visual en navegador autenticado.
