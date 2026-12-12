# Nexo AI

Nexo AI es una aplicación web en español que usa Puter.js para acceder a modelos externos y herramientas creativas. La aplicación principal está en `index.html`. Los perfiles de Nexo son configuraciones de instrucciones y enrutamiento: no son cinco modelos neuronales nuevos entrenados desde cero y el proyecto no contiene pesos de modelos locales.

## Edición definitiva — 11 de diciembre de 2026

### Cinco especializaciones nuevas
- **Nexo Tutor:** enseñanza adaptativa, explicaciones por pasos y pistas.
- **Nexo Study:** apuntes, resúmenes, esquemas y repaso basado en los documentos adjuntos.
- **Nexo Math:** problemas matemáticos con procedimiento, unidades y comprobación.
- **Nexo Languages:** traducción, gramática y práctica de idiomas.
- **Nexo Code Expert:** ingeniería de software, arquitectura, depuración, revisión y entrega de proyectos completos.

Todos los perfiles seleccionan dinámicamente un modelo real del catálogo de Puter. La elección depende de la tarea, modalidad, contexto, límite de salida, disponibilidad y tarifa publicada; si no existe un modelo compatible, Nexo informa en vez de fingir que lo ha ejecutado.

### Respuestas largas y entrega
- Presupuesto predeterminado aumentado a 3.072 tokens para respuestas normales y 8.192 para código/proyectos; hay opciones configurables hasta 8.192 y 12.000 respectivamente.
- Se amplió el espacio de contexto para no descartar tan pronto archivos y mensajes largos.
- El streaming lee los metadatos finales del proveedor (`finish_reason` / `stopReason`) y detecta cuando el proveedor termina por límite de salida.
- Cuando la respuesta se corta por ese límite, aparece **Continuar respuesta**. Nexo conserva el texto parcial y solicita el siguiente tramo sin repetir el principio. Cada continuación es otra solicitud al proveedor y puede consumir recursos adicionales.
- En entregas de código, Nexo conserva el contenido aunque no pueda transformarlo automáticamente en un archivo descargable.
- El botón de detener y los errores de transporte conservan el contenido que ya llegó.

### Modelos de pago y suscripciones
- Nexo consulta tarifas verificables del catálogo de Puter y solo ofrece modelos de pago que estén dentro del límite configurado para cada perfil.
- Antes de cada solicitud de pago aparece una confirmación con la tarifa publicada y una estimación orientativa; la estimación no es un precio garantizado ni un tope de gasto.
- No se guarda permiso permanente y no hay cambio silencioso a otro proveedor. Si se rechaza el pago, Nexo intenta una alternativa gratuita compatible.
- **Los pagos, planes, créditos y facturación se gestionan en Puter, no en Nexo.** Esta aplicación no contiene una pasarela, cartera, checkout ni formularios de tarjeta. Nunca introduzcas datos de pago en Nexo. Las compras requieren autorización del titular de la cuenta y, para menores, de un padre, madre o tutor.
- El precio de una suscripción o modelo puede cambiar; compruébalo en el sitio oficial de Puter antes de tomar una decisión.

### Seguridad y precisión
- Los perfiles y nombres de producto no se presentan como modelos entrenados.
- Los perfiles de estudio respetan el contenido de los archivos fuente y diferencian lo que está documentado de lo que es conocimiento adicional.
- El perfil de código exige inspeccionar el proyecto, preservar decisiones válidas, entregar archivos completos y distinguir pruebas reales de revisiones estáticas.
- Los modelos de pago mantienen confirmación por solicitud; los límites de la cuenta y del proveedor siguen vigentes.

## Archivos
- `index.html`: interfaz, chat, perfiles, router, streaming, continuación y creación de archivos.
- `api/read-url.js`: lector de páginas públicas.
- `manifest.webmanifest`, `service-worker.js` e `icons/`: instalación PWA y caché.
- `vercel.json`: configuración de despliegue y cabeceras.
- `scripts/` y `tests/`: comprobaciones locales.

## Despliegue
Importa el proyecto en Vercel con Node.js 20 o posterior. El lector de enlaces requiere que el endpoint `/api/read-url` esté disponible. La aplicación debe servirse mediante HTTPS para la instalación PWA y algunas funciones del navegador.

## Comprobaciones
```bash
npm run check
```

Las pruebas locales comprueban sintaxis y contratos del código. No sustituyen una prueba de chat con una sesión autenticada de Puter; disponibilidad, cuotas, tarifas, límites y latencia dependen de Puter y de la cuenta conectada.
