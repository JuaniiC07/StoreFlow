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
exports.InventoryService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let InventoryService = class InventoryService {
    constructor(prisma) {
        this.prisma = prisma;
    }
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
    async createMovement(dto, userId) {
        const { productId, type, quantity, reason } = dto;
        const product = await this.prisma.product.findUnique({
            where: { id: productId },
        });
        if (!product) {
            throw new common_1.NotFoundException(`Producto con id ${productId} no encontrado`);
        }
        let newStock = product.stock;
        if (type === 'IN') {
            newStock += quantity;
        }
        else if (type === 'OUT') {
            if (product.stock < quantity) {
                throw new common_1.BadRequestException(`Stock insuficiente. Stock actual: ${product.stock}, solicitado: ${quantity}`);
            }
            newStock -= quantity;
        }
        else if (type === 'ADJUSTMENT') {
            newStock = quantity;
        }
        return this.prisma.$transaction(async (tx) => {
            await tx.product.update({
                where: { id: productId },
                data: { stock: newStock },
            });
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
};
exports.InventoryService = InventoryService;
exports.InventoryService = InventoryService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], InventoryService);
//# sourceMappingURL=inventory.service.js.map