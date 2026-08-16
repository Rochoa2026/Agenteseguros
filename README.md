# SeguroAgente CRM

Aplicación PWA en HTML, CSS y JavaScript para agentes de seguros. Permite controlar clientes, prospectos, pólizas, cotizaciones, reclamos, agenda, comisiones, reportes y respaldos.

## Archivos incluidos

- `index.html`: aplicación principal.
- `styles.css`: diseño visual.
- `app.js`: lógica, almacenamiento local, exportación e importación.
- `manifest.json`: configuración PWA para instalar en celular.
- `sw.js`: service worker para funcionamiento básico offline.
- `favicon.png` e iconos `icon-72.png` a `icon-512.png`: icono de la aplicación.

## Cómo subir a GitHub Pages

1. Crear un repositorio nuevo en GitHub.
2. Subir todos los archivos de esta carpeta directamente a la raíz del repositorio.
3. Entrar a **Settings > Pages**.
4. En **Source**, seleccionar la rama `main` y carpeta `/root`.
5. Guardar y esperar que GitHub genere el enlace.
6. Abrir el enlace desde Chrome o Safari y usar la opción **Agregar a pantalla principal**.

## Uso recomendado

- Registrar primero clientes y prospectos.
- Registrar cada póliza con fecha de vencimiento.
- Usar la agenda para llamadas, visitas, reclamos y renovaciones.
- Revisar el panel principal cada mañana.
- Exportar respaldo JSON frecuentemente.
- Exportar CSV cuando se quiera analizar información en Excel.

## Importante

Los datos se guardan en el navegador del dispositivo usando `localStorage`. Si se borra el historial o se cambia de celular, los datos pueden perderse si no se ha exportado respaldo.
