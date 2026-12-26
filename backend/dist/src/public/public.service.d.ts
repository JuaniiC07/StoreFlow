import { PrismaService } from '../prisma/prisma.service';
import { PublicProductQueryDto, PublicCategoryQueryDto } from './dto/public-query.dto';
export declare class PublicService {
    private prisma;
    constructor(prisma: PrismaService);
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
    getProductById(id: string): Promise<{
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
}
