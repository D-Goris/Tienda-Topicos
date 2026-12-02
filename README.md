# Guía de Ejecución del Proyecto

1. Programas a descargar previos a cualquier cosa
Antes de comenzar, asegurense de tener instalados en su computadora:

- WSL (Windows Subsystem for Linux): Requerido para ejecutar Docker correctamente en Windows. Pueden instarlarlo ejecutando el siguiente comando en una terminal como administrador y esperando a que finalice:
  wsl --install
- Docker Desktop: Necesario para levantar el contenedor de la base de datos. Deben de tenerlo corriendo en segundo plano antes de iniciar el proyecto aunque no hace falta que inicien sesión con una cuenta.
- Node.js: Entorno de ejecución para el servidor, con la ultima version funcionara todo perfecto.

2. Configuración del entorno

- Variables de entorno: creen un archivo llamado `.env` en la raíz del proyecto y copien y peguen dentro de el la siguiente información:
  RUTA_BASE_API='/api/v1/tienda'
  PORT=3000
  URL_BD='mongodb://localhost:27017/Tienda_Tópicos'

2. Instalación de dependencias: Abran una terminal (Git Bash o una distinta a PowerShell) en la carpeta del proyecto y ejecuten tal cual este comando:
  npm install express cors mongoose dotenv

3. Iniciar el Servidor

Para levantar el servidor en modo desarrollo, ejecuten en una terminal (Git Bash o una distinta a PowerShell):

npm run dev

  > Nota sobre el primer inicio: La primera vez que ejecuten este comando, el proceso tardará un poco más de lo normal mientras Docker descarga la imagen y crea el contenedor de MongoDB. Una vez completado, la base de datos se poblará automáticamente con los datos iniciales del archivo `seed`. En los siguientes inicios, el servidor arrancará de inmediato con tan solo ejecutar el anterior comando.

# Info util de la Base de Datos

Si necesitan gestionar el contenedor de la base de datos de forma manual mientras trabajan, pueden utilizar los siguientes comandos:

*Detener la base de datos (conservando los datos guardados):
  docker compose down

* Detener la base de datos y eliminar todos los datos:
  docker compose down -v

En caso de querer cambiar los datos iniciales de la base de datos, se ha de moficicar el arhcivo seed y eliminar todos los datos de la base de datos (lo tendremos que hacer al final para incorporar los suficientes datos para la entrega pero por ahora deberian funcionar para las pruebas)