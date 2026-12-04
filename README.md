# Pruebas de aceptación ElectroLink

Los archivos `US01` a `US42` describen escenarios BDD. La carpeta `steps/` contiene un primer conjunto de Steps reales para siete escenarios de la landing marcados `@smoke` (US01–US07). Comprueban el DOM de la aplicación en un navegador y la validación del formulario; no son Steps simulados ni representan la ejecución del resto de escenarios.

## Ejecutar las pruebas disponibles

1. Iniciar `project-landing-page` localmente, por defecto en `http://127.0.0.1:4321`.
2. Instalar dependencias con `npm ci`.
3. Ejecutar `npm run test:landing:smoke`.

`LANDING_URL` permite cambiar la URL y `CHROME_PATH` la ruta de Chrome. El 3 de diciembre de 2026, contra la landing local con el caso de SUNAFIL incorporado en la sección Problema, pasaron los siete escenarios `@smoke` y sus 42 Steps. Los demás escenarios requieren Steps y, según el caso, dispositivos o servicios adicionales.
