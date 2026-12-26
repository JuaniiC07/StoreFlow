"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PublicService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let PublicService = class PublicService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getProducts(query) {
        const { search, categoryId, brandId, isActive, inStock, sortBy = 'createdAt', order = 'desc', page = 1, limit = 12, } = query;
        const skip = (page - 1) * limit;
        const where = {};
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
    async getProductById(id) {
        const product = await this.prisma.product.findUnique({
            where: { id, isActive: true },
            include: {
                category: { select: { id: true, name: true } },
                brand: { select: { id: true, name: true } },
            },
        });
        if (!product) {
            throw new common_1.NotFoundException(`Producto con id ${id} no encontrado`);
        }
        const { costPrice: _internalCostPrice, ...publicProduct } = product;
        return {
            ...publicProduct,
            images: product.images ? JSON.parse(product.images) : [],
            isLowStock: product.stock <= product.minStock,
            inStock: product.stock > 0,
        };
    }
    async getCategories(query) {
        const { search, isActive } = query;
        const where = {};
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
};
exports.PublicService = PublicService;
exports.PublicService = PublicService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], PublicService);
//# sourceMappingURL=public.service.js.map