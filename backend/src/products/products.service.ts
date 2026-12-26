import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  CreateProductDto,
  UpdateProductDto,
  ProductQueryDto,
} from './dto/product.dto';

@Injectable()
export class ProductsService {
  constructor(private prisma: PrismaService) {}

  async findAll(query: ProductQueryDto) {
    const {
      search,
      categoryId,
      isActive,
      lowStock,
      sortBy = 'createdAt',
      order = 'desc',
      page = 1,
      limit = 10,
    } = query;

    const skip = (page - 1) * limit;

    const where: any = {};

    if (search) {
      where.OR = [
        { name: { contains: search } },
        { sku: { contains: search } },
        { description: { contains: search } },
      ];
    }

    if (categoryId) {
      where.categoryId = categoryId;
    }

    if (isActive !== undefined) {
      where.isActive = isActive;
    }

    const [total, items] = await Promise.all([
      this.prisma.product.count({ where }),
      this.prisma.product.findMany({
        where,
        include: {
          category: { select: { id: true, name: true } },
          brand: { select: { id: true, name: true } },
        },
        orderBy: { [sortBy]: order },
        skip,
        take: limit,
      }),
    ]);

    // Filtrar lowStock si fue solicitado
    let processedItems = items.map((p) => ({
      ...p,
      images: p.images ? JSON.parse(p.images) : [],
      isLowStock: p.stock <= p.minStock,
    }));

    if (lowStock) {
      processedItems = processedItems.filter((p) => p.isLowStock);
    }

    return {
      data: processedItems,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string) {
    const product = await this.prisma.product.findUnique({
      where: { id },
      include: {
        category: true,
        brand: true,
        inventoryMovements: {
          take: 10,
          orderBy: { createdAt: 'desc' },
          include: { user: { select: { firstName: true, lastName: true } } },
        },
      },
    });

    if (!product) {
      throw new NotFoundException(`Producto con id ${id} no encontrado`);
    }

    return {
      ...product,
      images: product.images ? JSON.parse(product.images) : [],
      isLowStock: product.stock <= product.minStock,
    };
  }

  async create(createProductDto: CreateProductDto, userId: string) {
    const existingSku = await this.prisma.product.findUnique({
      where: { sku: createProductDto.sku },
    });
    if (existingSku) {
      throw new BadRequestException('El SKU ya está en uso por otro producto');
    }

    const category = await this.prisma.category.findUnique({
      where: { id: createProductDto.categoryId },
    });
    if (!category) {
      throw new BadRequestException('La categoría indicada no existe');
    }

    const initialStock = createProductDto.stock ?? 0;
    const imagesString = JSON.stringify(createProductDto.images ?? []);

    const product = await this.prisma.$transaction(async (tx) => {
      const created = await tx.product.create({
        data: {
          sku: createProductDto.sku,
          name: createProductDto.name,
          description: createProductDto.description,
          price: createProductDto.price,
          costPrice: createProductDto.costPrice,
          stock: initialStock,
          minStock: createProductDto.minStock ?? 5,
          weight: createProductDto.weight,
          images: imagesString,
          categoryId: createProductDto.categoryId,
          brandId: createProductDto.brandId,
        },
        include: { category: true },
      });

      // Si se crea con stock inicial > 0, registrar movimiento de inventario inicial
      if (initialStock > 0) {
        await tx.inventoryMovement.create({
          data: {
            productId: created.id,
            type: 'IN',
            quantity: initialStock,
            reason: 'Stock inicial al crear producto',
            userId,
          },
        });
      }

      return created;
    });

    return {
      ...product,
      images: product.images ? JSON.parse(product.images) : [],
    };
  }

  async update(id: string, updateProductDto: UpdateProductDto) {
    await this.findOne(id);

    if (updateProductDto.categoryId) {
      const category = await this.prisma.category.findUnique({
        where: { id: updateProductDto.categoryId },
      });
      if (!category) {
        throw new BadRequestException('La categoría indicada no existe');
      }
    }

    const data: any = { ...updateProductDto };
    if (updateProductDto.images) {
      data.images = JSON.stringify(updateProductDto.images);
    }

    const updated = await this.prisma.product.update({
      where: { id },
      data,
      include: { category: true, brand: true },
    });

    return {
      ...updated,
      images: updated.images ? JSON.parse(updated.images) : [],
    };
  }

  async toggleStatus(id: string) {
    const product = await this.findOne(id);
    const updated = await this.prisma.product.update({
      where: { id },
      data: { isActive: !product.isActive },
    });
    return {
      id: updated.id,
      isActive: updated.isActive,
      message: `Producto ${updated.isActive ? 'activado' : 'desactivado'} con éxito`,
    };
  }

  async remove(id: string) {
    // Soft-delete
    return this.toggleStatus(id);
  }
}
