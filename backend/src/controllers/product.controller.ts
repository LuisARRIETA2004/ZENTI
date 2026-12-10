import { Request, Response } from 'express';
import { prisma } from '../config/prisma.js';

export const getProducts = async (req: Request, res: Response) => {
  try {
    const { category } = req.query;

    const products = await prisma.product.findMany({
      where: {
        isActive: true,
        ...(category ? { category: { slug: String(category) } } : {}),
      },
      include: { category: true },
      orderBy: { createdAt: 'asc' },
    });

    res.json(products);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener el catálogo de productos' });
  }
};

export const getProductBySlug = async (req: Request, res: Response) => {
  try {
    const { slug } = req.params;

    const product = await prisma.product.findUnique({
      where: { slug: String(slug) },
      include: { category: true },
    });

    if (!product) {
      return res.status(404).json({ error: 'Producto no encontrado' });
    }

    res.json(product);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener el detalle del producto' });
  }
};