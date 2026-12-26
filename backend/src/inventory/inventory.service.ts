import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateInventoryMovementDto } from './dto/inventory.dto';

@Injectable()
export class InventoryService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.inventoryMovement.findMany({
      include: {
        product: { select: { id: true, name: true, sku: true } },
        user: { select: { id: true, firstName: true, lastName: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
  }

  async createMovement(dto: CreateInventoryMovementDto, userId: string) {
    const { productId, type, quantity, reason } = dto;

    const product = await this.prisma.product.findUnique({
      where: { id: productId },
    });

    if (!product) {
      throw new NotFoundException(`Producto con id ${productId} no encontrado`);
    }

    let newStock = product.stock;

    if (type === 'IN') {
      newStock += quantity;
    } else if (type === 'OUT') {
      if (product.stock < quantity) {
        throw new BadRequestException(
          `Stock insuficiente. Stock actual: ${product.stock}, solicitado: ${quantity}`,
        );
      }
      newStock -= quantity;
    } else if (type === 'ADJUSTMENT') {
      // En ajuste manual, quantity representa el nuevo stock absoluto o la diferencia. Usaremos diferencia o absoluto. 
      // Por simplicidad en StoreFlow, quantity es el nuevo stock objetivo.
      newStock = quantity;
    }

    return this.prisma.$transaction(async (tx) => {
      // Actualizar stock del producto
      await tx.product.update({
        where: { id: productId },
        data: { stock: newStock },
      });

      // Registrar el movimiento
      const movement = await tx.inventoryMovement.create({
        data: {
          productId,
          type,
          quantity: type === 'ADJUSTMENT' ? Math.abs(newStock - product.stock) : quantity,
          reason,
          userId,
        },
        include: {
          product: { select: { name: true, sku: true, stock: true } },
          user: { select: { firstName: true, lastName: true } },
        },
      });

      return movement;
    });
  }
}
