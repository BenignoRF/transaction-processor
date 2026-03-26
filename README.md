# Transaction Processor – QR Payments Backend

## Descripción

Este proyecto implementa un servicio backend para procesar pagos mediante QR entre usuarios y comercios.

El sistema permite:
- Procesamiento de pagos con validación de saldo
- Registro de transacciones
- Idempotencia para evitar cobros duplicados
- Control de concurrencia para mantener consistencia en los saldos

La solución está diseñada siguiendo buenas prácticas y principios de arquitectura limpia.

---

## Tecnologías

- Node.js
- NestJS
- TypeScript
- PostgreSQL
- TypeORM
- Docker

---

## Cómo ejecutar el proyecto

### 1. Levantar la base de datos

docker compose up -d

### 2. Instalar dependencias

npm install

### 3. Ejecutar seed de datos

npm run seed

### 4. Iniciar la aplicación

npm run start:dev

Servidor disponible en:

http://localhost:3000

---

## Endpoint principal

### POST /payment

Procesa un pago desde un usuario hacia un comercio.

### Request

{
  "user_id": "user-001",
  "amount": 100,
  "currency": "PEN",
  "merchant_id": "merchant-001",
  "payment_id": "pay-001"
}

### Respuesta exitosa

{
  "payment_id": "pay-001",
  "status": "SUCCESS",
  "message": "Pago procesado correctamente"
}

### Respuesta idempotente

{
  "payment_id": "pay-001",
  "status": "SUCCESS",
  "message": "Reintento idempotente: devolviendo resultado previo"
}

### Respuesta de error

{
  "status": "FAILED",
  "message": "Saldo insuficiente"
}

---

## Decisiones de diseño

### Base de datos

Se eligió PostgreSQL porque:
- Garantiza consistencia ACID
- Soporta transacciones y bloqueo de filas
- Es ideal para operaciones financieras

---

### Idempotencia

- Se utiliza un `payment_id` único
- Existe una restricción UNIQUE en base de datos
- Si se repite el mismo request:
  - No se procesa nuevamente
  - Se devuelve el resultado anterior
- Se valida que los datos coincidan para evitar inconsistencias

---

### Concurrencia

- Se usan transacciones de base de datos
- Se aplica bloqueo pesimista (`FOR UPDATE`)
- Se evita que múltiples solicitudes modifiquen el mismo saldo al mismo tiempo

---

## Arquitectura

```mermaid
flowchart TD
    A[Cliente / App QR] --> B[Amazon API Gateway]

    B --> C[AWS WAF / Seguridad]
    C --> D[Application Load Balancer]

    D --> E1[Payment Service - ECS Fargate]
    D --> E2[Payment Service - ECS Fargate]
    D --> E3[Payment Service - ECS Fargate]

    E1 --> F[ElastiCache Redis]
    E2 --> F
    E3 --> F

    E1 --> G[(Amazon RDS PostgreSQL - Primary)]
    E2 --> G
    E3 --> G

    G --> H[(Read Replica)]

    E1 --> I[SQS Queue]
    E2 --> I
    E3 --> I

    I --> J[Worker - Notificaciones]
    I --> K[Worker - Auditoría]
    I --> L[Worker - Antifraude]

    E1 --> M[CloudWatch Logs]
    E2 --> M
    E3 --> M

    N[Secrets Manager] --> E1
    N --> E2
    N --> E3
```

---

## Escalabilidad

- Servicios stateless escalables horizontalmente
- Base de datos con posibilidad de réplicas de lectura
- Uso de colas para procesos asíncronos
- Caché para optimización de rendimiento

---

## Consistencia de datos

- PostgreSQL como fuente de verdad
- Transacciones garantizan atomicidad
- Locking evita condiciones de carrera
- Idempotencia evita duplicidad de pagos

---

## Conclusión

Esta solución garantiza:

- ✔ Consistencia en saldos  
- ✔ Pagos idempotentes  
- ✔ Manejo seguro de concurrencia  
- ✔ Arquitectura escalable  

Está diseñada para funcionar correctamente bajo condiciones reales de producción.

---

## Autor

Desarrollador Backend Benigno Ranilla – Reto Técnico
