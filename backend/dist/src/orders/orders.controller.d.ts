import { OrdersService } from './orders.service';
import { CreateOrderDto, UpdateOrderDto, OrderQueryDto } from './dto/order.dto';
export declare class OrdersController {
    private readonly ordersService;
    constructor(ordersService: OrdersService);
    findAll(query: OrderQueryDto): Promise<{
        data: {
            items: {
                id: string;
                productId: string;
                quantity: number;
                productName: string;
                sku: string;
                unitPrice: number;
                subtotal: number;
            }[];
            customerName: string;
            shipment: {
                id: string;
                orderId: string;
                carrier: string;
                trackingNumber: string | null;
                shippedAt: Date | null;
                deliveredAt: Date | null;
            };
            customer: {
                id: string;
                email: string;
                firstName: string;
                lastName: string;
            };
            id: string;
            orderNumber: string;
            customerId: string;
            status: string;
            paymentStatus: string;
            shippingAddress: string;
            subtotal: number;
            discount: number;
            shippingCost: number;
            total: number;
            createdAt: Date;
            updatedAt: Date;
        }[];
        pagination: {
            total: number;
            page: number;
            limit: number;
            totalPages: number;
        };
    }>;
    findOne(id: string): Promise<{
        items: {
            id: string;
            productId: string;
            quantity: number;
            productName: string;
            sku: string;
            unitPrice: number;
            subtotal: number;
        }[];
        customerName: string;
        customer: {
            email: string;
            firstName: string;
            lastName: string;
        };
        shipment: {
            id: string;
            orderId: string;
            carrier: string;
            trackingNumber: string | null;
            shippedAt: Date | null;
            deliveredAt: Date | null;
        };
        id: string;
        orderNumber: string;
        customerId: string;
        status: string;
        paymentStatus: string;
        shippingAddress: string;
        subtotal: number;
        discount: number;
        shippingCost: number;
        total: number;
        createdAt: Date;
        updatedAt: Date;
    }>;
    create(createOrderDto: CreateOrderDto, user: any): Promise<{
        items: any[];
        customerName: string;
        discount: number;
        shippingCost: number;
        total: number;
        id: string;
        orderNumber: string;
        customerId: string;
        status: string;
        paymentStatus: string;
        shippingAddress: string;
        subtotal: number;
        createdAt: Date;
        updatedAt: Date;
    }>;
    update(id: string, updateOrderDto: UpdateOrderDto): Promise<{
        customerName: string;
        customer: {
            firstName: string;
            lastName: string;
        };
        items: ({
            product: {
                name: string;
            };
        } & {
            id: string;
            orderId: string;
            productId: string;
            quantity: number;
            unitPrice: number;
            subtotal: number;
        })[];
        id: string;
        orderNumber: string;
        customerId: string;
        status: string;
        paymentStatus: string;
        shippingAddress: string;
        subtotal: number;
        discount: number;
        shippingCost: number;
        total: number;
        createdAt: Date;
        updatedAt: Date;
    }>;
    remove(id: string): Promise<{
        id: string;
        orderNumber: string;
        customerId: string;
        status: string;
        paymentStatus: string;
        shippingAddress: string;
        subtotal: number;
        discount: number;
        shippingCost: number;
        total: number;
        createdAt: Date;
        updatedAt: Date;
    }>;
}
