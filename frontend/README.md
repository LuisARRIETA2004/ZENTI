# Zenti Venezuela — Frontend

Tienda y panel administrativo con Next.js App Router, TypeScript y Tailwind CSS. Para configuración y pasos de desarrollo, consulta el [README del monorepo](../README.md).

## Comandos

```powershell
npm run dev
npm run lint
npm run build
```

Configura `NEXT_PUBLIC_API_URL` en `.env.local` para conectar con el API Express. Los datos de pago públicos también pueden configurarse allí con las variables `NEXT_PUBLIC_ZELLE_*`, `NEXT_PUBLIC_PAGO_MOVIL_*` y `NEXT_PUBLIC_BINANCE_PAY_ID`.
