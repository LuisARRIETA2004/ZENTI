import { Request, Response } from 'express';
import { prisma } from '../config/prisma.js';

export const createOrder = async (req: Request, res: Response) => {
  try {
    const { customerName, customerPhone, shippingAddress, paymentMethod, paymentReference, items } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ error: 'El carrito está vacío' });
    }

    // Ejecutamos todo como una transacción atómica en PostgreSQL
    const newOrder = await prisma.$transaction(async (tx) => {
      let totalAmount = 0;
      const orderItemsData = [];

      for (const item of items) {
        const product = await tx.product.findUnique({ where: { id: item.productId } });

        if (!product || product.stock < item.quantity) {
          throw new Error(`Stock insuficiente para ${product?.name || 'el producto solicitado'}`);
        }

        // Descontar inventario
        await tx.product.update({
          where: { id: product.id },
          data: { stock: { decrement: item.quantity } },
        });

        const unitPrice = Number(product.price);
        totalAmount += unitPrice * item.quantity;

        orderItemsData.push({
          productId: product.id,
          quantity: item.quantity,
          unitPrice,
        });
      }

      // Crear la orden con su detalle
      return await tx.order.create({
        data: {
          customerName,
          customerPhone,
          shippingAddress,
          paymentMethod,
          paymentReference,
          totalAmount,
          items: { create: orderItemsData },
        },
        include: { items: { include: { product: true } } },
      });
    });

    res.status(201).json(newOrder);
  } catch (error: any) {
    res.status(400).json({ error: error.message || 'Error al procesar la orden' });
  }
};

export const getOrders = async (_req: Request, res: Response) => {
  try {
    const orders = await prisma.order.findMany({
      include: { items: { include: { product: true } } },
      orderBy: { createdAt: 'desc' },
    });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ error: 'Error al listar las órdenes' });
  }
};

export const updateOrderStatus = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const updatedOrder = await prisma.order.update({
      where: { id: String(id) },
      data: { status },
    });

    res.json(updatedOrder);
  } catch (error) {
    res.status(500).json({ error: 'Error al actualizar el estado de la orden' });
  }
};