# BancoXYZ

Aplicación de demostración desarrollada con React Native, Expo y TypeScript como prueba técnica.

## Requisitos

- **En el computador:** [Node.js LTS](https://nodejs.org/es/download), que incluye npm. En Windows se puede usar el instalador `.msi`. Después de instalarlo, abre una terminal nueva y verifica:

  ```powershell
  node --version
  npm.cmd --version
  ```

- **En el celular:** Expo Go compatible con la versión del proyecto (Expo SDK 58). Descárgalo desde [Google Play](https://play.google.com/store/apps/details?id=host.exp.exponent), [App Store](https://apps.apple.com/app/expo-go/id982107779) o consulta las versiones disponibles en [Expo Go](https://expo.dev/go).
- Conexión a Internet para descargar las dependencias y Expo Go. Para conectarse normalmente, el computador y el celular deben estar en la misma red Wi-Fi y permitir la comunicación entre ellos.
- Git es opcional: solo se necesita para clonar el repositorio; también puedes descargar el ZIP desde GitHub.

No es necesario instalar Expo CLI, Jest, Android Studio ni un emulador de forma global para probar la aplicación en un celular con Expo Go.

## Instalación y ejecución en Windows

1. Descarga el proyecto desde [GitHub](https://github.com/DidierPinto/bancoxyz) con **Code > Download ZIP** y extrae el contenido completo. La carpeta puede llamarse `bancoxyz-master`; puedes cambiarle el nombre. También puedes clonarlo si tienes Git instalado.
2. Abre CMD o PowerShell en la carpeta extraída que contiene `package.json`, `App.tsx` y la carpeta `src`. Por ejemplo, ajusta la ruta según donde lo hayas descargado:

   ```powershell
   cd "C:\ruta\a\bancoxyz-master"
   ```

3. **Solo la primera vez en cada copia**, o después de cambiar las dependencias, instálalas:

   ```powershell
   npm.cmd install --include=dev
   ```

   Espera a que termine y regrese el símbolo de la terminal. El ZIP y Git no incluyen `node_modules`; este comando instala Expo y las herramientas de prueba como Jest. Las advertencias `npm warn deprecated` no significan por sí solas que la instalación haya fallado; si aparece un error, revísalo antes de continuar.

4. Inicia el servidor de desarrollo:

   ```powershell
   npm.cmd start
   ```

   Una vez instaladas las dependencias, en los siguientes inicios basta ejecutar este comando desde la carpeta del proyecto. Espera a que aparezca el código QR y deja la terminal abierta mientras usas la aplicación.
5. Conecta el celular a la misma red Wi-Fi que el computador. En **Android**, abre Expo Go y usa la opción para escanear el QR. En **iPhone**, escanea el QR con la cámara y abre el enlace en Expo Go. En un iPhone físico, inicia sesión con la misma cuenta de Expo en el computador y en Expo Go; en el computador puedes usar `npx.cmd expo login`. Espera mientras carga la aplicación.

Para detener el servidor, vuelve a la terminal y presiona `Ctrl+C`.

### Si algo no funciona

- **`expo` o `jest` no se reconoce:** comprueba que estás en la carpeta correcta y que `npm.cmd install --include=dev` terminó sin errores. Luego repite `npm.cmd start` o `npm.cmd test`.
- **El QR aparece pero el celular no conecta:** revisa la red Wi-Fi, desactiva una VPN si interfiere y verifica que el firewall permita la conexión. En redes restringidas puedes detener el servidor y probar `npm.cmd start -- --tunnel`. El túnel puede requerir instalar `@expo/ngrok`, es más lento y expone el servidor mediante una URL pública; úsalo solo en un entorno de confianza. Consulta la [documentación de Expo](https://docs.expo.dev/more/expo-cli/#tunneling).
- **Expo Go informa que el SDK no es compatible:** instala una versión de Expo Go compatible con el SDK indicado en `package.json`; consulta [Expo Go](https://expo.dev/go).
- **Faltan archivos como `src`:** extrae de nuevo el ZIP completo, conservando la estructura de carpetas, y ejecuta los comandos dentro de esa copia completa.

## Pruebas

Después de instalar las dependencias, ejecuta:

```powershell
npm.cmd test
```

## Auditoría de dependencias

La revisión con `npm audit` del 22 de diciembre de 2026 reportó 35 vulnerabilidades: 19 moderadas y 16 altas. El resultado puede cambiar con nuevas versiones y avisos de seguridad.
No se aplicó `npm audit fix --force`: la herramienta propone cambios incompatibles, incluida una versión anterior de Expo. Las dependencias pendientes de corrección deben revisarse y probarse antes de cualquier uso fuera de esta demostración.

Para consultar el estado actualizado:
```powershell
npm.cmd audit
```

## Funcionalidad actual
- Inicio de sesión simulado y cierre de sesión; la sesión solo permanece en memoria y se pierde al cerrar la aplicación.
- Cuentas con la cual se puede probar la aplicacion de acceso:
  - Didier:  `didier.pinto@bancoxyz.com`,     contraseña `Banco1234`.
  - Marcela: `marcela.gonzales@bancoxyz.com`, contraseña `Banco1234`
  - Usuario: `usuario@bancoxyz.com`,          contraseña `Demo1234`.

- El servicio `src/services/authService.ts` reproduce la estructura de la respuesta de `POST /login` sin realizar solicitudes de red.
- La pantalla de inicio consulta un saldo en COP mediante `src/services/balanceService.ts`, que simula `GET /balance` sin conexión de red. Cada cuenta tiene un saldo de demostración independiente y el token simulado identifica la cuenta; no ofrece seguridad real.
- Las transferencias simuladas funcionan entre Didier (CC `1033`), Marcela (CC `1025`) y Usuario (CC `1234`). El valor se ingresa en pesos enteros y la fecha en `AAAA-MM-DD`.
- Con fecha de hoy, se descuenta el monto al remitente y se acredita al destinatario. Las operaciones futuras quedan pendientes sin reservar fondos y se procesan en orden de fecha cuando corresponda, cada minuto mientras la aplicación está activa o al volver a primer plano. Si no hay saldo, quedan fallidas y no se reintentan automáticamente. El reloj y la fecha son los del dispositivo.
- Los saldos y transferencias viven solo en memoria en una misma instancia: cerrar sesión no los borra, pero cerrar o recargar la aplicación los reinicia. No se ejecutan con la app cerrada ni se sincronizan entre dispositivos; esta simulación no sustituye un servidor o una programación bancaria real.
- El listado muestra las transferencias enviadas y programadas de la cuenta activa. Permite combinar filtros por nombre parcial (sin distinguir mayúsculas), valor exacto en pesos y fecha exacta en formato `AAAA-MM-DD`. Los registros permanecen únicamente en memoria.

Las credenciales y el token son exclusivamente de demostración. **No se deben usar para datos reales ni como mecanismo de autenticación de producción.**

## Capturas de pantalla

<img src="docs/screenshots/captura-01.jpg" alt="Captura de la aplicación 1" width="220" /> <img src="docs/screenshots/captura-02.jpg" alt="Captura de la aplicación 2" width="220" /> <img src="docs/screenshots/captura-03.jpg" alt="Captura de la aplicación 3" width="220" />

<img src="docs/screenshots/captura-04.jpg" alt="Captura de la aplicación 4" width="220" /> <img src="docs/screenshots/captura-05.jpg" alt="Captura de la aplicación 5" width="220" /> <img src="docs/screenshots/captura-06.jpg" alt="Captura de la aplicación 6" width="220" />

## Organización

- `App.tsx`: decide qué pantalla mostrar según la sesión.
- `src/screens/`: pantallas de la aplicación.
- `src/components/`: componentes reutilizables, como la tarjeta de saldo.
- `src/services/`: servicios simulados.
- `src/types/`: contratos de datos.
- `__tests__/`: pruebas automatizadas.
