import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Sembrando datos iniciales de Zenti Venezuela...');

  // 1. Crear Categorías
  const dashCams = await prisma.category.upsert({
    where: { slug: 'dash-cams' },
    update: {},
    create: { name: 'Dash Cams', slug: 'dash-cams' },
  });

  const hogar = await prisma.category.upsert({
    where: { slug: 'gama-hogar' },
    update: {},
    create: { name: 'Gama Hogar', slug: 'gama-hogar' },
  });

  const sport = await prisma.category.upsert({
    where: { slug: 'deportivas' },
    update: {},
    create: { name: 'Cámaras Deportivas', slug: 'deportivas' },
  });

  // 2. Crear Productos Reales de Zenti
  await prisma.product.upsert({
    where: { slug: 'zenti-one' },
    update: {},
    create: {
      name: 'Zenti One',
      slug: 'zenti-one',
      description: 'Sistema de triple cámara vehicular (frontal, cabina y retroceso) con grabación en bucle y visión nocturna infrarroja.',
      price: 89.99,
      stock: 15,
      categoryId: dashCams.id,
      specs: {
        camaras: '3 Lentes (Frontal + Interior + Trasera)',
        resolucion: '1080p Full HD',
        visionNocturna: 'Sí, Infrarroja',
        grabacion: 'En bucle automático',
        audio: 'Micrófono integrado',
      },
      images: ['/images/zenti-one.png'],
    },
  });

  await prisma.product.upsert({
    where: { slug: 'zenti-doorbell' },
    update: {},
    create: {
      name: 'Zenti Smart Doorbell',
      slug: 'zenti-doorbell',
      description: 'Timbre inteligente Wi-Fi con cámara 2K gran angular de 145°, sensor PIR de movimiento y audio bidireccional en vivo.',
      price: 69.99,
      stock: 10,
      categoryId: hogar.id,
      specs: {
        resolucion: '2K Ultra Claro',
        angulo: '145° Gran Angular',
        audio: 'Intercomunicador bidireccional activo',
        deteccion: 'Sensor PIR inteligente de personas',
      },
      images: ['/images/zenti-doorbell.png'],
    },
  });

  await prisma.product.upsert({
    where: { slug: 'zenti-sport' },
    update: {},
    create: {
      name: 'Zenti Sport',
      slug: 'zenti-sport',
      description: 'Cámara de acción ultracompacta ideal para motociclistas, ciclismo y actividades extremas.',
      price: 59.99,
      stock: 8,
      categoryId: sport.id,
      specs: {
        resolucion: '1080p / 60fps',
        portabilidad: 'Clip magnético y cordón incluidos',
        bateria: 'Hasta 120 minutos continuos',
      },
      images: ['/images/zenti-sport.png'],
    },
  });

  console.log('✅ Base de datos poblada con éxito.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });