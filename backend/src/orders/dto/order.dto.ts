import { IsNotEmpty, IsNumber, IsString, IsOptional, IsArray, Min, Max, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateOrderItemDto {
  @IsString()
  @IsNotEmpty()
  productId: string;

  @IsNumber()
  @Min(1)
  @Type(() => Number)
  quantity: number;
}

export class CreateOrderDto {
  @IsNotEmpty()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateOrderItemDto)
  items: CreateOrderItemDto[];

  @IsString()
  @IsNotEmpty()
  customerId: string;

  @IsNumber()
  @Min(0)
  @Type(() => Number)
  discount?: number;

  @IsNumber()
  @Min(0)
  @Type(() => Number)
  shippingCost?: number;
}

export class UpdateOrderDto {
  @IsOptional()
  @IsString()
  status?: 'PENDING' | 'DELIVERED' | 'CANCELLED';

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Type(() => Number)
  discount?: number;
}

export class OrderQueryDto {
  @IsString()
  @IsOptional()
  search?: string;

  @IsOptional()
  @Type(() => Boolean)
  lowStock?: boolean;

  @IsString()
  @IsOptional()
  sortBy?: 'createdAt' | 'total' | 'status';

  @IsString()
  @IsOptional()
  order?: 'asc' | 'desc';

  @IsNumber()
  @Min(1)
  @Type(() => Number)
  page?: number = 1;

  @IsNumber()
  @Min(1)
  @Type(() => Number)
  limit?: number = 10;
}

export class OrderResponseDto {
  id: string;
  orderNumber: string;
  status: string;
  total: number;
  discount: number;
  shippingCost: number;
  subtotal: number;
  customerName: string;
  createdAt: Date;

  constructor(partial: Partial<OrderResponseDto>) {
    Object.assign(this, partial);
  }
}