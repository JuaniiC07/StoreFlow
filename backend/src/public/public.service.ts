import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { PublicProductQueryDto, PublicCategoryQueryDto } from './dto/public-query.dto';

@Injectable()
export class PublicService {
  constructor(private prisma: PrismaService) {}

  async getProducts(query: PublicProductQueryDto) {
    const {
      search,
      categoryId,
      brandId,
      isActive,
      inStock,
      sortBy = 'createdAt',
      order = 'desc',
      page = 1,
      limit = 12,
    } = query;

    const skip = (page - 1) * limit;

    const where: any = {};

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { sku: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (categoryId) {
      where.categoryId = categoryId;
    }

    if (brandId) {
      where.brandId = brandId;
    }

    if (isActive !== undefined) {
      where.isActive = isActive;
    }

    if (inStock) {
      where.stock = { gt: 0 };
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

    const processedItems = items.map((p) => {
      const { costPrice: _internalCostPrice, ...publicProduct } = p;
      return {
        ...publicProduct,
        images: p.images ? JSON.parse(p.images) : [],
        isLowStock: p.stock <= p.minStock,
        inStock: p.stock > 0,
      };
    });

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

  async getProductById(id: string) {
    const product = await this.prisma.product.findUnique({
      where: { id, isActive: true },
      include: {
        category: { select: { id: true, name: true } },
        brand: { select: { id: true, name: true } },
      },
    });

    if (!product) {
      throw new NotFoundException(`Producto con id ${id} no encontrado`);
    }

    const { costPrice: _internalCostPrice, ...publicProduct } = product;

    return {
      ...publicProduct,
      images: product.images ? JSON.parse(product.images) : [],
      isLowStock: product.stock <= product.minStock,
      inStock: product.stock > 0,
    };
  }

  async getCategories(query: PublicCategoryQueryDto) {
    const { search, isActive } = query;

    const where: any = {};

    if (search) {
      where.name = { contains: search, mode: 'insensitive' };
    }

    if (isActive !== undefined) {
      where.isActive = isActive;
    }

    const categories = await this.prisma.category.findMany({
      where,
      include: {
        _count: {
          select: { products: { where: { isActive: true } } },
        },
      },
      orderBy: { name: 'asc' },
    });

    return categories.map((c) => ({
      ...c,
      productCount: c._count.products,
    }));
  }

  async getBrands() {
    const brands = await this.prisma.brand.findMany({
      include: {
        _count: {
          select: { products: { where: { isActive: true } } },
        },
      },
      orderBy: { name: 'asc' },
    });

    return brands.map((b) => ({
      ...b,
      productCount: b._count.products,
    }));
  }
}