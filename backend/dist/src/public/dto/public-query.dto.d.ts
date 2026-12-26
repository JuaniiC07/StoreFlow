export declare class PublicProductQueryDto {
    search?: string;
    categoryId?: string;
    brandId?: string;
    isActive?: boolean;
    inStock?: boolean;
    sortBy?: 'name' | 'price' | 'createdAt';
    order?: 'asc' | 'desc';
    page?: number;
    limit?: number;
}
export declare class PublicCategoryQueryDto {
    search?: string;
    isActive?: boolean;
}
