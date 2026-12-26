export declare class CreateProductDto {
    sku: string;
    name: string;
    description?: string;
    price: number;
    costPrice: number;
    stock?: number;
    minStock?: number;
    weight?: number;
    images?: string[];
    categoryId: string;
    brandId?: string;
}
export declare class UpdateProductDto {
    name?: string;
    description?: string;
    price?: number;
    costPrice?: number;
    minStock?: number;
    weight?: number;
    images?: string[];
    isActive?: boolean;
    categoryId?: string;
    brandId?: string;
}
export declare class ProductQueryDto {
    search?: string;
    categoryId?: string;
    isActive?: boolean;
    lowStock?: boolean;
    sortBy?: 'name' | 'price' | 'stock' | 'createdAt';
    order?: 'asc' | 'desc';
    page?: number;
    limit?: number;
}
