# Zenti Venezuela

Plataforma de comercio electrónico para cámaras vehiculares, cámaras deportivas y soluciones de seguridad inteligente para el hogar. El monorepo separa la tienda y el panel administrativo en Next.js del API REST en Express, con PostgreSQL y Prisma como almacenamiento.

## Arquitectura

```text
ZENTI/
├── backend/   # Express + TypeScript + Prisma
│   ├── prisma/ # Esquema, migraciones y seed
│   └── src/    # API, controladores, rutas y autenticación
└── frontend/  # Next.js App Router + TypeScript + Tailwind CSS
    ├── app/    # Catálogo, checkout y administración
    ├── components/
    └── context/
```

### Modelo de datos

```mermaid
erDiagram
    Category ||--o{ Product : contiene
    Product ||--o{ OrderItem : aparece_en
    Order ||--|{ OrderItem : incluye
    User o|--o{ Order : realiza

    Category {
        string id PK
        string name
        string slug UK
    }
    Product {
        string id PK
        string name
        string slug UK
        decimal price
        int stock
        json specs
        string categoryId FK
    }
    User {
        string id PK
        string email UK
        string passwordHash
        enum role
    }
    Order {
        string id PK
        string userId FK
        string customerName
        string customerPhone
        decimal totalAmount
        enum paymentMethod
        enum status
    }
    OrderItem {
        string id PK
        string orderId FK
        string productId FK
        int quantity
        decimal unitPrice
    }
```

## Tecnologías

- **Frontend:** Next.js App Router, React, TypeScript, Tailwind CSS y ESLint.
- **Backend:** Node.js, Express 5, TypeScript y CORS.
- **Datos:** PostgreSQL y Prisma ORM.
- **Administración:** sesión Bearer temporal configurada mediante credenciales de entorno.

## Requisitos

- Node.js 20.19 o posterior y npm (requerido por ESLint 10 del frontend).
- PostgreSQL local o remoto.

## Ejecutar localmente

### 1. Configurar y levantar el backend

Desde la raíz del repositorio:

```powershell
cd backend
npm install
```

Configura `backend/.env` con la URL real de PostgreSQL y credenciales administrativas:

```dotenv
PORT=4000
DATABASE_URL="postgresql://USUARIO:CONTRASENA@localhost:5432/zenti_db?schema=public"
ADMIN_EMAIL=admin@zenti.ve
ADMIN_PASSWORD=define-una-contrasena-segura
```

Inicializa la base de datos, genera Prisma Client y carga el catálogo de demostración:

```powershell
npx prisma migrate dev
npx prisma generate
npx prisma db seed
```

Arranca la API en modo desarrollo:

```powershell
npm run dev
```

El API queda disponible en `http://localhost:4000/api`. La tienda consulta `/products`; el checkout publica a `/orders`; el acceso administrativo comienza en `/auth/login`. Las rutas de lectura y actualización de órdenes requieren el token Bearer devuelto por el login.

### 2. Configurar y levantar el frontend

En una segunda terminal desde la raíz:

```powershell
cd frontend
npm install
```

El archivo `frontend/.env.local` debe incluir:

```dotenv
NEXT_PUBLIC_API_URL=http://localhost:4000/api
```

Las instrucciones de pago reales se pueden configurar allí con `NEXT_PUBLIC_ZELLE_EMAIL`, `NEXT_PUBLIC_ZELLE_HOLDER`, `NEXT_PUBLIC_PAGO_MOVIL_BANK`, `NEXT_PUBLIC_PAGO_MOVIL_PHONE`, `NEXT_PUBLIC_PAGO_MOVIL_RIF` y `NEXT_PUBLIC_BINANCE_PAY_ID`. No se incluyeron valores ficticios: mientras estén vacíos, el checkout indica cómo solicitar los datos oficiales.

Arranca Next.js:

```powershell
npm run dev
```

Abre `http://localhost:3000`. Las credenciales de administración son las definidas en `ADMIN_EMAIL` y `ADMIN_PASSWORD` en `backend/.env`.

## Builds de producción

```powershell
cd backend
npm run build

cd ..\frontend
npm run build
```
