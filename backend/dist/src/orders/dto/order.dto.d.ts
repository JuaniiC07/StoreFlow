export declare class CreateOrderItemDto {
    productId: string;
    quantity: number;
}
export declare class CreateOrderDto {
    items: CreateOrderItemDto[];
    customerId: string;
    discount?: number;
    shippingCost?: number;
}
export declare class UpdateOrderDto {
    status?: 'PENDING' | 'DELIVERED' | 'CANCELLED';
    discount?: number;
}
export declare class OrderQueryDto {
    search?: string;
    lowStock?: boolean;
    sortBy?: 'createdAt' | 'total' | 'status';
    order?: 'asc' | 'desc';
    page?: number;
    limit?: number;
}
export declare class OrderResponseDto {
    id: string;
    orderNumber: string;
    status: string;
    total: number;
    discount: number;
    shippingCost: number;
    subtotal: number;
    customerName: string;
    createdAt: Date;
    constructor(partial: Partial<OrderResponseDto>);
}
