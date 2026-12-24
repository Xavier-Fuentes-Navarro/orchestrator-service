# SOD · Predicción de consumo
Conserva acquisition-service, prediction-service, orchestrator-service y frontend como carpetas hermanas.

## Preparar el modelo local

Los repositorios públicos excluyen los CSV, el modelo y los informes con observaciones. Antes de iniciar los servicios elige una de estas opciones.

- Con el paquete privado original, ejecuta desde orchestrator-service `python3 preparar-modelo.py /ruta/SOD-4.zip` (en Windows, `py preparar-modelo.py C:\ruta\SOD-4.zip`). Se comprueban los destinos y se conservan las versiones locales que difieran.
- Con los CSV originales, entrena el modelo según el apartado de datos. Crea la carpeta acquisition-service/model antes de copiar el informe.

## Despliegue

Desde orchestrator-service ejecuta `docker compose up --build` y abre http://127.0.0.1 cuando el predictor esté listo. Para cambiar el puerto web usa PORT_FRONTEND=8090 en .env. Para detener ejecuta `docker compose down`.

## Prueba sin Docker
Con Node.js 24 ejecuta npm ci en cada uno de los tres servicios y luego node test.js desde orchestrator-service. La prueba usa almacenamiento temporal y requiere libres los puertos 3001, 3002 y 8080. Para dejar los servicios activos usa node start.js y sirve frontend por HTTP en un puerto permitido por FRONTEND_ORIGIN.

## Datos
Los tres ejemplos de Kaggle se conservan bajo el identificador de API moodle por compatibilidad. Envía POST /executions al puerto 8080 con {"mode":"moodle","example":0,"details":true}. Se predice el siguiente registro, sin intervalo fijo confirmado. Kunna es una opción heredada independiente y no se necesita para estas muestras. Las estimaciones diarias carecen de validación específica.

Para entrenar instala requirements.txt en un entorno Python aislado en prediction-service y ejecuta python train.py X_consumo.csv y_consumo.csv con los dos archivos del conjunto de consumo. Copia después model/report.json a acquisition-service/model/ y reconstruye los contenedores. El reparto aleatorio de los datos no mide el rendimiento en un periodo futuro independiente.

Para usar la conexión opcional con Kunna define KUNNA_TOKEN y DEVICE_ID en el entorno de adquisición o en el .env local de Compose. No los añadas al repositorio. En Postman utiliza las variables token y device_id.
