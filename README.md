# BancoXYZ

Aplicación de demostración desarrollada con React Native, Expo y TypeScript como prueba técnica. **No se conecta a un banco real.** El proyecto está en desarrollo.

## Requisitos

- Node.js LTS y npm.
- Un dispositivo con Expo Go compatible o un entorno de emulación de Android/iOS.

## Instalación y ejecución

En una terminal situada en la carpeta del proyecto:

```powershell
npm.cmd install
npm.cmd start
```

Escanea el código QR con Expo Go. En PowerShell se utiliza `npm.cmd` para evitar el bloqueo de `npm.ps1` cuando la política de ejecución impide scripts. En otros entornos puede usarse `npm`.

## Pruebas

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
- Cuentas ficticias de acceso:
  - Didier: `didier.pinto@bancoxyz` (también `didier.pinto@bancoxyz.com`), contraseña `Banco1234`.
  - Marcela: `marcela.gonzales@bancoxyz.com`, contraseña `Banco1234` (asignada para la demostración).
  - Usuario anterior: `usuario@bancoxyz.com`, contraseña `Demo1234`.
- El correo de Didier sin `.com` se admite únicamente como identificador ficticio; no es una dirección de correo pública estándar.
- El servicio `src/services/authService.ts` reproduce la estructura de la respuesta de `POST /login` sin realizar solicitudes de red.
- La pantalla de inicio consulta un saldo ficticio en COP mediante `src/services/balanceService.ts`, que simula `GET /balance` sin conexión de red. Cada cuenta tiene un saldo de demostración independiente y el token simulado identifica la cuenta; no ofrece seguridad real.
- Las transferencias simuladas funcionan entre Didier (CC `1033`), Marcela (CC `1025`) y Usuario (CC `1234`). El valor se ingresa en pesos enteros y la fecha en `AAAA-MM-DD`.
- Con fecha de hoy, se descuenta el monto al remitente y se acredita al destinatario. Las operaciones futuras quedan pendientes sin reservar fondos y se procesan en orden de fecha cuando corresponda, cada minuto mientras la aplicación está activa o al volver a primer plano. Si no hay saldo, quedan fallidas y no se reintentan automáticamente. El reloj y la fecha son los del dispositivo.
- Los saldos y transferencias viven solo en memoria en una misma instancia: cerrar sesión no los borra, pero cerrar o recargar la aplicación los reinicia. No se ejecutan con la app cerrada ni se sincronizan entre dispositivos; esta simulación no sustituye un servidor o una programación bancaria real.
- El listado muestra las transferencias enviadas y programadas de la cuenta activa. Permite combinar filtros por nombre parcial (sin distinguir mayúsculas), valor exacto en pesos y fecha exacta en formato `AAAA-MM-DD`. Los registros permanecen únicamente en memoria.

Las credenciales y el token son exclusivamente de demostración. **No se deben usar para datos reales ni como mecanismo de autenticación de producción.**

## Organización

- `App.tsx`: decide qué pantalla mostrar según la sesión.
- `src/screens/`: pantallas de la aplicación.
- `src/components/`: componentes reutilizables, como la tarjeta de saldo.
- `src/services/`: servicios simulados.
- `src/types/`: contratos de datos.
- `__tests__/`: pruebas automatizadas.
