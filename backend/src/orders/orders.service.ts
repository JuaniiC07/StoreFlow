import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateOrderDto, UpdateOrderDto, OrderQueryDto } from './dto/order.dto';
import { CreateOrderItemDto } from './dto/order.dto';

@Injectable()
export class OrdersService {
  constructor(private prisma: PrismaService) {}

  async findByUserId(userId: string, query: OrderQueryDto) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { email: true },
    });

    if (!user) {
      throw new NotFoundException('Usuario no encontrado');
    }

    // Find customer linked to this user (customers are created from the user's email)
    const customer = await this.prisma.customer.findFirst({
      where: { email: user.email },
    });

    const where: any = {};

    if (customer) {
      where.customerId = customer.id;
    } else {
      // No customer linked - return empty
      return { data: [], pagination: { total: 0, page: 1, limit: 10, totalPages: 0 } };
    }

    if (query.search) {
      where.OR = [
        { orderNumber: { contains: query.search } },
      ];
    }

    const page = query.page || 1;
    const limit = query.limit || 10;
    const skip = (page - 1) * limit;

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

  async findAll(query: OrderQueryDto) {
    const { search, lowStock, sortBy = 'createdAt', order = 'desc', page = 1, limit = 10 } = query;

    const skip = (page - 1) * limit;

    const where: any = {};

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

  async findOne(id: string) {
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
      throw new NotFoundException(`Pedido con id ${id} no encontrado`);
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

  async create(createOrderDto: CreateOrderDto, userId: string) {
    const { items, customerId, discount = 0, shippingCost = 0 } = createOrderDto;

    // Validar que el cliente existe
    const customer = await this.prisma.customer.findUnique({
      where: { id: customerId },
    });
    if (!customer) {
      throw new NotFoundException('Cliente no encontrado');
    }

    // Validar y procesar items
    let subtotal = 0;
    const orderItemsData = [];

    for (const item of items) {
      const product = await this.prisma.product.findUnique({
        where: { id: item.productId },
      });

      if (!product) {
        throw new NotFoundException(`Producto con id ${item.productId} no encontrado`);
      }

      if (!product.isActive) {
        throw new BadRequestException(`Producto ${product.name} no está activo`);
      }

      if (product.stock < item.quantity) {
        throw new BadRequestException(
          `Stock insuficiente para ${product.name}. Stock actual: ${product.stock}, solicitado: ${item.quantity}`,
        );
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

      // Actualizar stock del producto y registrar movimiento de salida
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

    // Calcular totales
    const discountAmount = typeof discount === 'number' && discount > 0 ? discount : 0;
    const shipping = typeof shippingCost === 'number' && shippingCost > 0 ? shippingCost : 0;
    const total = subtotal - discountAmount + shipping;

    // Crear el pedido dentro de una transacción
    const order = await this.prisma.$transaction(async (tx) => {
      // Generar número de pedido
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

      // Crear los items del pedido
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

  async update(id: string, updateOrderDto: UpdateOrderDto) {
    await this.findOne(id);

    const data: any = { ...updateOrderDto };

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

  async createFromCart(
    userId: string,
    items: { productId: string; quantity: number }[],
    shippingAddress: string,
    discount = 0,
    shippingCost = 0,
  ) {
    // Find or create customer linked to this user
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('Usuario no encontrado');
    }

    let customer = await this.prisma.customer.findFirst({
      where: { email: user.email },
    });

    if (!customer) {
      // Create customer from user data
      customer = await this.prisma.customer.create({
        data: {
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
        },
      });
    }

    // Validar y procesar items
    let subtotal = 0;
    const orderItemsData = [];

    for (const item of items) {
      const product = await this.prisma.product.findUnique({
        where: { id: item.productId },
      });

      if (!product) {
        throw new NotFoundException(`Producto con id ${item.productId} no encontrado`);
      }

      if (!product.isActive) {
        throw new BadRequestException(`Producto ${product.name} no está activo`);
      }

      if (product.stock < item.quantity) {
        throw new BadRequestException(
          `Stock insuficiente para ${product.name}. Stock actual: ${product.stock}, solicitado: ${item.quantity}`,
        );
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

      // Actualizar stock del producto y registrar movimiento de salida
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

    // Calcular totales
    const discountAmount = typeof discount === 'number' && discount > 0 ? discount : 0;
    const shipping = typeof shippingCost === 'number' && shippingCost > 0 ? shippingCost : 0;
    const total = subtotal - discountAmount + shipping;

    // Crear el pedido dentro de una transacción
    const order = await this.prisma.$transaction(async (tx) => {
      // Generar número de pedido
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

      // Crear los items del pedido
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

      // Crear registro de pago simulado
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

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.order.delete({ where: { id } });
  }
}