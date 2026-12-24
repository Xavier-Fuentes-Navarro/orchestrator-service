# SOD · Predicción de consumo
Conserva acquisition-service, prediction-service, orchestrator-service y frontend como carpetas hermanas.

## Preparar el modelo local

Los repositorios públicos excluyen los CSV, el modelo y los informes con observaciones. Antes de iniciar los servicios elige una de estas opciones.

- Con el paquete privado original, ejecuta desde orchestrator-service `python3 preparar-modelo.py /ruta/SOD-4.zip` (en Windows, `py preparar-modelo.py C:\ruta\SOD-4.zip`). Se comprueban los destinos y se conservan las versiones locales que difieran.
- Con los CSV originales, entrena el modelo según el apartado de datos. Crea la carpeta acquisition-service/model antes de copiar el informe.

## Predicción con datos reales de Kunna

Después de preparar el modelo, abre una terminal en `orchestrator-service`. Si ya tienes un archivo `.env`, conserva sus valores. Para crear uno nuevo:

```bash
cp -n .env.example .env
chmod 600 .env
nano .env
```

En `KUNNA_TOKEN` pega el valor completo de TOKEN del material autorizado del Sprint 3, en una sola línea, sin espacios. El contador de la práctica figura en `Datos/contador.txt` del Sprint 1. Comprueba que `DEVICE_ID` coincide. Mantén el token fuera de Git y de las imágenes.

```bash
docker compose up -d --build
docker compose ps
```

Con el puerto de la plantilla, abre http://localhost:8090 y pulsa **Predecir**. Al construir la imagen de adquisición, Docker descarga y verifica el certificado intermedio de Sectigo. El equipo necesita acceso a Internet durante la construcción. No hace falta instalar certificados a mano.

Para verificar la última ejecución del botón, abre http://localhost:8080/history y busca el registro nuevo con `inputMode` igual a `kunna`. Su `dataId` debe coincidir con el `id` de la muestra de http://localhost:3001/measurements. Comprueba allí las tres fechas y los consumos en kWh. Sin token la petición predeterminada utiliza una muestra local.

## Despliegue

Desde orchestrator-service ejecuta `docker compose up --build` y abre http://127.0.0.1 cuando el predictor esté listo. Para cambiar el puerto web usa PORT_FRONTEND=8090 en .env. Para detener ejecuta `docker compose down`.

## Prueba sin Docker
Con Node.js 24 ejecuta npm ci en cada uno de los tres servicios y luego node test.js desde orchestrator-service. La prueba usa almacenamiento temporal y requiere libres los puertos 3001, 3002 y 8080. Para dejar los servicios activos usa node start.js y sirve frontend por HTTP en un puerto permitido por FRONTEND_ORIGIN.

## Datos
Los tres ejemplos de Kaggle se conservan bajo el identificador de API moodle por compatibilidad. Envía POST /executions al puerto 8080 con {"mode":"moodle","example":0,"details":true}. Se predice el siguiente registro, sin intervalo fijo confirmado. Kunna es una opción heredada independiente y no se necesita para estas muestras. Las estimaciones diarias carecen de validación específica.

Para entrenar instala requirements.txt en un entorno Python aislado en prediction-service y ejecuta python train.py X_consumo.csv y_consumo.csv con los dos archivos del conjunto de consumo. Copia después model/report.json a acquisition-service/model/ y reconstruye los contenedores. El reparto aleatorio de los datos no mide el rendimiento en un periodo futuro independiente.

Para usar la conexión opcional con Kunna define KUNNA_TOKEN y DEVICE_ID en el entorno de adquisición o en el .env local de Compose. No los añadas al repositorio. En Postman utiliza las variables token y device_id.
