import { PrismaService } from '../prisma/prisma.service';
import { CreateCustomerDto, UpdateCustomerDto } from './dto/customer.dto';
export declare class CustomersService {
    private prisma;
    constructor(prisma: PrismaService);
    findAll(): Promise<({
        _count: {
            orders: number;
        };
    } & {
        id: string;
        firstName: string;
        lastName: string;
        email: string;
        phone: string | null;
        address: string | null;
        createdAt: Date;
        updatedAt: Date;
    })[]>;
    findOne(id: string): Promise<{
        orders: {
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
    } & {
        id: string;
        firstName: string;
        lastName: string;
        email: string;
        phone: string | null;
        address: string | null;
        createdAt: Date;
        updatedAt: Date;
    }>;
    create(dto: CreateCustomerDto): Promise<{
        id: string;
        firstName: string;
        lastName: string;
        email: string;
        phone: string | null;
        address: string | null;
        createdAt: Date;
        updatedAt: Date;
    }>;
    update(id: string, dto: UpdateCustomerDto): Promise<{
        id: string;
        firstName: string;
        lastName: string;
        email: string;
        phone: string | null;
        address: string | null;
        createdAt: Date;
        updatedAt: Date;
    }>;
    remove(id: string): Promise<{
        id: string;
        firstName: string;
        lastName: string;
        email: string;
        phone: string | null;
        address: string | null;
        createdAt: Date;
        updatedAt: Date;
    }>;
}
