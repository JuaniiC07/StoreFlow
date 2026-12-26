import { PublicService } from './public.service';
import { PublicProductQueryDto, PublicCategoryQueryDto } from './dto/public-query.dto';
import { OrdersService } from '../orders/orders.service';
export declare class PublicController {
    private publicService;
    private ordersService;
    constructor(publicService: PublicService, ordersService: OrdersService);
    getProducts(query: PublicProductQueryDto): Promise<{
        data: {
            images: any;
            isLowStock: boolean;
            inStock: boolean;
            category: {
                id: string;
                name: string;
            };
            brand: {
                id: string;
                name: string;
            };
            id: string;
            sku: string;
            name: string;
            description: string | null;
            price: number;
            stock: number;
            minStock: number;
            weight: number | null;
            isActive: boolean;
            categoryId: string;
            brandId: string | null;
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
    getProduct(id: string): Promise<{
        images: any;
        isLowStock: boolean;
        inStock: boolean;
        category: {
            id: string;
            name: string;
        };
        brand: {
            id: string;
            name: string;
        };
        id: string;
        sku: string;
        name: string;
        description: string | null;
        price: number;
        stock: number;
        minStock: number;
        weight: number | null;
        isActive: boolean;
        categoryId: string;
        brandId: string | null;
        createdAt: Date;
        updatedAt: Date;
    }>;
    getCategories(query: PublicCategoryQueryDto): Promise<{
        productCount: number;
        _count: {
            products: number;
        };
        id: string;
        name: string;
        description: string | null;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
    }[]>;
    getBrands(): Promise<{
        productCount: number;
        _count: {
            products: number;
        };
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
    }[]>;
    createOrder(req: any, body: {
        items: {
            productId: string;
            quantity: number;
        }[];
        shippingAddress: string;
        discount?: number;
        shippingCost?: number;
    }): Promise<{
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
    getMyOrders(req: any, query: any): Promise<{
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
                firstName: string;
                lastName: string;
                email: string;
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
}
