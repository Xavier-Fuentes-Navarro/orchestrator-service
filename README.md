# SOD · Predicción de consumo

## Ejecutar los cuatro repositorios con Docker Compose

Se necesita Git, Docker con Compose e Internet. El modelo entrenado y su normalización están incluidos en `prediction-service/bundled/`. No se necesita un ZIP, Python ni los CSV para ejecutar la aplicación.

Desde una carpeta vacía:

```bash
git clone https://github.com/Xavier-Fuentes-Navarro/acquisition-service.git
git clone https://github.com/Xavier-Fuentes-Navarro/prediction-service.git
git clone https://github.com/Xavier-Fuentes-Navarro/orchestrator-service.git
git clone https://github.com/Xavier-Fuentes-Navarro/frontend.git
cd orchestrator-service
```

Si ya están descargados, coloca las cuatro carpetas al mismo nivel, con los nombres anteriores sin el sufijo `-main`, y entra en `orchestrator-service`.

## Configuración

Crea el archivo local si aún no existe. Puedes dejar el token vacío para probar la inferencia ONNX con una entrada sintética.

```bash
cp -n .env.example .env
chmod 600 .env
nano .env
```

Para consultar los tres consumos diarios reales, en `KUNNA_TOKEN` pega el valor completo de TOKEN del material autorizado del Sprint 3, en una sola línea, sin espacios. El contador de la práctica figura en `Datos/contador.txt` del Sprint 1. Comprueba que `DEVICE_ID` coincide. Mantén el token fuera de Git y de las imágenes.

```bash
docker compose up -d --build
docker compose ps
```

Con el puerto de la plantilla, abre http://localhost:8090 y pulsa **Predecir**. Al construir la imagen de adquisición, Docker descarga y verifica el certificado intermedio de Sectigo. El equipo necesita acceso a Internet durante la construcción. No hace falta instalar certificados a mano.

Para verificar la última ejecución del botón, abre http://localhost:8080/history y busca el registro nuevo con `inputMode` igual a `kunna`. Su `dataId` debe coincidir con el `id` de la muestra de http://localhost:3001/measurements. Comprueba allí las tres fechas y los consumos en kWh. Sin token la petición predeterminada utiliza una muestra local.

Para detener los contenedores ejecuta `docker compose down`. Tras cambiar el token vuelve a ejecutar `docker compose up -d`.

## Prueba sin Docker
Con Node.js 24 ejecuta npm ci en cada uno de los tres servicios y luego node test.js desde orchestrator-service. La prueba usa almacenamiento temporal y requiere libres los puertos 3001, 3002 y 8080. Para dejar los servicios activos usa node start.js y sirve frontend por HTTP en un puerto permitido por FRONTEND_ORIGIN.

## Datos
El modo `moodle` utiliza tres entradas sintéticas de prueba con predicciones calculadas por el modelo ONNX. La API conserva este nombre por compatibilidad. El modo `kunna` requiere credenciales válidas. Las estimaciones diarias carecen de validación específica.

Para entrenar instala requirements.txt en un entorno Python aislado en prediction-service y ejecuta python train.py X_consumo.csv y_consumo.csv con los dos archivos del conjunto de consumo. Crea la carpeta acquisition-service/model/ y copia allí model/report.json y reconstruye los contenedores. El reparto aleatorio de los datos no mide el rendimiento en un periodo futuro independiente.

Para usar la conexión opcional con Kunna define KUNNA_TOKEN y DEVICE_ID en el entorno de adquisición o en el .env local de Compose. No los añadas al repositorio. En Postman utiliza las variables token y device_id.
