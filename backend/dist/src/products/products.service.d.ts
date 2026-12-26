import { PrismaService } from '../prisma/prisma.service';
import { CreateProductDto, UpdateProductDto, ProductQueryDto } from './dto/product.dto';
export declare class ProductsService {
    private prisma;
    constructor(prisma: PrismaService);
    findAll(query: ProductQueryDto): Promise<{
        data: {
            images: any;
            isLowStock: boolean;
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
            costPrice: number;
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
    findOne(id: string): Promise<{
        images: any;
        isLowStock: boolean;
        inventoryMovements: ({
            user: {
                firstName: string;
                lastName: string;
            };
        } & {
            id: string;
            productId: string;
            type: string;
            quantity: number;
            reason: string;
            userId: string;
            referenceId: string | null;
            createdAt: Date;
        })[];
        category: {
            id: string;
            name: string;
            description: string | null;
            isActive: boolean;
            createdAt: Date;
            updatedAt: Date;
        };
        brand: {
            id: string;
            name: string;
            createdAt: Date;
            updatedAt: Date;
        };
        id: string;
        sku: string;
        name: string;
        description: string | null;
        price: number;
        costPrice: number;
        stock: number;
        minStock: number;
        weight: number | null;
        isActive: boolean;
        categoryId: string;
        brandId: string | null;
        createdAt: Date;
        updatedAt: Date;
    }>;
    create(createProductDto: CreateProductDto, userId: string): Promise<{
        images: any;
        category: {
            id: string;
            name: string;
            description: string | null;
            isActive: boolean;
            createdAt: Date;
            updatedAt: Date;
        };
        id: string;
        sku: string;
        name: string;
        description: string | null;
        price: number;
        costPrice: number;
        stock: number;
        minStock: number;
        weight: number | null;
        isActive: boolean;
        categoryId: string;
        brandId: string | null;
        createdAt: Date;
        updatedAt: Date;
    }>;
    update(id: string, updateProductDto: UpdateProductDto): Promise<{
        images: any;
        category: {
            id: string;
            name: string;
            description: string | null;
            isActive: boolean;
            createdAt: Date;
            updatedAt: Date;
        };
        brand: {
            id: string;
            name: string;
            createdAt: Date;
            updatedAt: Date;
        };
        id: string;
        sku: string;
        name: string;
        description: string | null;
        price: number;
        costPrice: number;
        stock: number;
        minStock: number;
        weight: number | null;
        isActive: boolean;
        categoryId: string;
        brandId: string | null;
        createdAt: Date;
        updatedAt: Date;
    }>;
    toggleStatus(id: string): Promise<{
        id: string;
        isActive: boolean;
        message: string;
    }>;
    remove(id: string): Promise<{
        id: string;
        isActive: boolean;
        message: string;
    }>;
}
