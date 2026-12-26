import { PrismaService } from '../prisma/prisma.service';
import { CreateInventoryMovementDto } from './dto/inventory.dto';
export declare class InventoryService {
    private prisma;
    constructor(prisma: PrismaService);
    findAll(): Promise<({
        user: {
            id: string;
            firstName: string;
            lastName: string;
        };
        product: {
            id: string;
            name: string;
            sku: string;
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
    })[]>;
    createMovement(dto: CreateInventoryMovementDto, userId: string): Promise<{
        user: {
            firstName: string;
            lastName: string;
        };
        product: {
            name: string;
            sku: string;
            stock: number;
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
    }>;
}
