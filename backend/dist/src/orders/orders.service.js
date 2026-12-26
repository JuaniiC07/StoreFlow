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
exports.OrdersService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let OrdersService = class OrdersService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async findByUserId(userId, query) {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
            select: { email: true },
        });
        if (!user) {
            throw new common_1.NotFoundException('Usuario no encontrado');
        }
        const customer = await this.prisma.customer.findFirst({
            where: { email: user.email },
        });
        const where = {};
        if (customer) {
            where.customerId = customer.id;
        }
        else {
            return { data: [], pagination: { total: 0, page: 1, limit: 10, totalPages: 0 } };
        }
        if (query.search) {
            where.OR = [
                { orderNumber: { contains: query.search } },
            ];
        }
        const skip = (query.page - 1) * (query.limit || 10);
        const limit = query.limit || 10;
        const [total, items] = await Promise.all([
            this.prisma.order.count({ where }),
            this.prisma.order.findMany({
                where,
                include: {
                    customer: {
                        select: {
                            id: true,
                            firstName: true,
                            lastName: true,
                            email: true,
                        },
                    },
                    items: {
                        include: {
                            product: {
                                select: {
                                    id: true,
                                    name: true,
                                    sku: true,
                                    price: true,
                                },
                            },
                        },
                    },
                    shipment: true,
                },
                orderBy: { [query.sortBy || 'createdAt']: query.order || 'desc' },
                skip,
                take: limit,
            }),
        ]);
        return {
            data: items.map((o) => ({
                ...o,
                items: o.items.map((item) => ({
                    id: item.id,
                    productId: item.productId,
                    quantity: item.quantity,
                    productName: item.product?.name,
                    sku: item.product?.sku,
                    unitPrice: item.unitPrice,
                    subtotal: item.subtotal,
                })),
                customerName: o.customer
                    ? o.customer.firstName + ' ' + o.customer.lastName
                    : '',
                shipment: o.shipment,
            })),
            pagination: {
                total,
                page: query.page || 1,
                limit,
                totalPages: Math.ceil(total / limit),
            },
        };
    }
    async findAll(query) {
        const { search, lowStock, sortBy = 'createdAt', order = 'desc', page = 1, limit = 10 } = query;
        const skip = (page - 1) * limit;
        const where = {};
        if (search) {
            where.OR = [
                { orderNumber: { contains: search } },
                { customer: { firstName: { contains: search } } },
                { customer: { lastName: { contains: search } } },
            ];
        }
        const [total, items] = await Promise.all([
            this.prisma.order.count({ where }),
            this.prisma.order.findMany({
                where,
                include: {
                    customer: {
                        select: {
                            id: true,
                            firstName: true,
                            lastName: true,
                            email: true,
                        },
                    },
                    items: {
                        include: {
                            product: {
                                select: {
                                    id: true,
                                    name: true,
                                    sku: true,
                                    price: true,
                                },
                            },
                        },
                    },
                    shipment: true,
                },
                orderBy: { [sortBy]: order },
                skip,
                take: limit,
            }),
        ]);
        return {
            data: items.map((o) => ({
                ...o,
                items: o.items.map((item) => ({
                    id: item.id,
                    productId: item.productId,
                    quantity: item.quantity,
                    productName: item.product?.name,
                    sku: item.product?.sku,
                    unitPrice: item.unitPrice,
                    subtotal: item.subtotal,
                })),
                customerName: o.customer
                    ? o.customer.firstName + ' ' + o.customer.lastName
                    : '',
                shipment: o.shipment,
            })),
            pagination: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
            },
        };
    }
    async findOne(id) {
        const order = await this.prisma.order.findUnique({
            where: { id },
            include: {
                customer: { select: { firstName: true, lastName: true, email: true } },
                items: {
                    include: { product: { select: { name: true, sku: true, price: true } } },
                },
                shipment: true,
            },
        });
        if (!order) {
            throw new common_1.NotFoundException(`Pedido con id ${id} no encontrado`);
        }
        return {
            ...order,
            items: order.items.map((item) => ({
                id: item.id,
                productId: item.productId,
                quantity: item.quantity,
                productName: item.product?.name,
                sku: item.product?.sku,
                unitPrice: item.unitPrice,
                subtotal: item.subtotal,
            })),
            customerName: order.customer?.firstName + ' ' + order.customer?.lastName,
        };
    }
    async create(createOrderDto, userId) {
        const { items, customerId, discount = 0, shippingCost = 0 } = createOrderDto;
        const customer = await this.prisma.customer.findUnique({
            where: { id: customerId },
        });
        if (!customer) {
            throw new common_1.NotFoundException('Cliente no encontrado');
        }
        let subtotal = 0;
        const orderItemsData = [];
        for (const item of items) {
            const product = await this.prisma.product.findUnique({
                where: { id: item.productId },
            });
            if (!product) {
                throw new common_1.NotFoundException(`Producto con id ${item.productId} no encontrado`);
            }
            if (!product.isActive) {
                throw new common_1.BadRequestException(`Producto ${product.name} no está activo`);
            }
            if (product.stock < item.quantity) {
                throw new common_1.BadRequestException(`Stock insuficiente para ${product.name}. Stock actual: ${product.stock}, solicitado: ${item.quantity}`);
            }
            const unitPrice = product.price;
            const itemSubtotal = unitPrice * item.quantity;
            subtotal += itemSubtotal;
            orderItemsData.push({
                productId: product.id,
                quantity: item.quantity,
                unitPrice,
                subtotal: itemSubtotal,
            });
            await this.prisma.$transaction(async (tx) => {
                await tx.product.update({
                    where: { id: product.id },
                    data: { stock: { decrement: item.quantity } },
                });
                await tx.inventoryMovement.create({
                    data: {
                        productId: product.id,
                        type: 'OUT',
                        quantity: item.quantity,
                        reason: 'Pedido de venta',
                        userId,
                    },
                });
            });
        }
        const discountAmount = typeof discount === 'number' && discount > 0 ? discount : 0;
        const shipping = typeof shippingCost === 'number' && shippingCost > 0 ? shippingCost : 0;
        const total = subtotal - discountAmount + shipping;
        const order = await this.prisma.$transaction(async (tx) => {
            const orderNumber = 'ORD-' + Math.random().toString(36).substring(2, 8).toUpperCase();
            const created = await tx.order.create({
                data: {
                    orderNumber,
                    customerId,
                    status: 'PENDING',
                    paymentStatus: 'PENDING',
                    shippingAddress: '',
                    subtotal,
                    discount: discountAmount,
                    shippingCost: shipping,
                    total,
                },
            });
            for (const itemData of orderItemsData) {
                await tx.orderItem.create({
                    data: {
                        orderId: created.id,
                        productId: itemData.productId,
                        quantity: itemData.quantity,
                        unitPrice: itemData.unitPrice,
                        subtotal: itemData.subtotal,
                    },
                });
            }
            return created;
        });
        return {
            ...order,
            items: orderItemsData,
            customerName: customer.firstName + ' ' + customer.lastName,
            discount: discountAmount,
            shippingCost: shipping,
            total,
        };
    }
    async update(id, updateOrderDto) {
        await this.findOne(id);
        const data = { ...updateOrderDto };
        const order = await this.prisma.order.update({
            where: { id },
            data,
            include: {
                customer: { select: { firstName: true, lastName: true } },
                items: { include: { product: { select: { name: true } } } },
            },
        });
        return {
            ...order,
            customerName: order.customer?.firstName + ' ' + order.customer?.lastName,
        };
    }
    async createFromCart(userId, items, shippingAddress, discount = 0, shippingCost = 0) {
        const user = await this.prisma.user.findUnique({ where: { id: userId } });
        if (!user) {
            throw new common_1.NotFoundException('Usuario no encontrado');
        }
        let customer = await this.prisma.customer.findFirst({
            where: { email: user.email },
        });
        if (!customer) {
            customer = await this.prisma.customer.create({
                data: {
                    firstName: user.firstName,
                    lastName: user.lastName,
                    email: user.email,
                },
            });
        }
        let subtotal = 0;
        const orderItemsData = [];
        for (const item of items) {
            const product = await this.prisma.product.findUnique({
                where: { id: item.productId },
            });
            if (!product) {
                throw new common_1.NotFoundException(`Producto con id ${item.productId} no encontrado`);
            }
            if (!product.isActive) {
                throw new common_1.BadRequestException(`Producto ${product.name} no está activo`);
            }
            if (product.stock < item.quantity) {
                throw new common_1.BadRequestException(`Stock insuficiente para ${product.name}. Stock actual: ${product.stock}, solicitado: ${item.quantity}`);
            }
            const unitPrice = product.price;
            const itemSubtotal = unitPrice * item.quantity;
            subtotal += itemSubtotal;
            orderItemsData.push({
                productId: product.id,
                quantity: item.quantity,
                unitPrice,
                subtotal: itemSubtotal,
            });
            await this.prisma.$transaction(async (tx) => {
                await tx.product.update({
                    where: { id: product.id },
                    data: { stock: { decrement: item.quantity } },
                });
                await tx.inventoryMovement.create({
                    data: {
                        productId: product.id,
                        type: 'OUT',
                        quantity: item.quantity,
                        reason: 'Pedido de venta tienda',
                        userId,
                    },
                });
            });
        }
        const discountAmount = typeof discount === 'number' && discount > 0 ? discount : 0;
        const shipping = typeof shippingCost === 'number' && shippingCost > 0 ? shippingCost : 0;
        const total = subtotal - discountAmount + shipping;
        const order = await this.prisma.$transaction(async (tx) => {
            const orderNumber = 'ORD-' + Math.random().toString(36).substring(2, 8).toUpperCase();
            const created = await tx.order.create({
                data: {
                    orderNumber,
                    customerId: customer.id,
                    status: 'PENDING',
                    paymentStatus: 'PENDING',
                    shippingAddress,
                    subtotal,
                    discount: discountAmount,
                    shippingCost: shipping,
                    total,
                },
            });
            for (const itemData of orderItemsData) {
                await tx.orderItem.create({
                    data: {
                        orderId: created.id,
                        productId: itemData.productId,
                        quantity: itemData.quantity,
                        unitPrice: itemData.unitPrice,
                        subtotal: itemData.subtotal,
                    },
                });
            }
            await tx.payment.create({
                data: {
                    orderId: created.id,
                    provider: 'SIMULATED',
                    amount: total,
                    status: 'PENDING',
                },
            });
            return created;
        });
        return {
            ...order,
            items: orderItemsData,
            customerName: customer.firstName + ' ' + customer.lastName,
            discount: discountAmount,
            shippingCost: shipping,
            total,
        };
    }
    async remove(id) {
        await this.findOne(id);
        return this.prisma.order.delete({ where: { id } });
    }
};
exports.OrdersService = OrdersService;
exports.OrdersService = OrdersService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], OrdersService);
//# sourceMappingURL=orders.service.js.map