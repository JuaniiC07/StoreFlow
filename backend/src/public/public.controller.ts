import {
  Controller,
  Get,
  Param,
  Query,
  UseGuards,
  Request,
  Post,
  Body,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { PublicService } from './public.service';
import { PublicProductQueryDto, PublicCategoryQueryDto } from './dto/public-query.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { OrdersService } from '../orders/orders.service';

@ApiTags('Public Store')
@Controller('public')
export class PublicController {
  constructor(
    private publicService: PublicService,
    private ordersService: OrdersService,
  ) {}

  @Get('products')
  @ApiOperation({ summary: 'Get paginated list of products for storefront' })
  async getProducts(@Query() query: PublicProductQueryDto) {
    return this.publicService.getProducts(query);
  }

  @Get('products/:id')
  @ApiOperation({ summary: 'Get product details by ID' })
  async getProduct(@Param('id') id: string) {
    return this.publicService.getProductById(id);
  }

  @Get('categories')
  @ApiOperation({ summary: 'Get all categories for storefront navigation' })
  async getCategories(@Query() query: PublicCategoryQueryDto) {
    return this.publicService.getCategories(query);
  }

  @Get('brands')
  @ApiOperation({ summary: 'Get all brands for filtering' })
  async getBrands() {
    return this.publicService.getBrands();
  }

  // ========== Authenticated endpoints for CLIENT role ==========

  @Post('orders')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('CLIENT')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create order from cart (CLIENT only)' })
  async createOrder(
    @Request() req: any,
    @Body() body: { items: { productId: string; quantity: number }[]; shippingAddress: string; discount?: number; shippingCost?: number },
  ) {
    return this.ordersService.createFromCart(
      req.user.userId, // userId from JWT
      body.items,
      body.shippingAddress,
      body.discount,
      body.shippingCost,
    );
  }

  @Get('orders')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('CLIENT')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get authenticated customer orders' })
  async getMyOrders(@Request() req: any, @Query() query: any) {
    return this.ordersService.findByUserId(req.user.userId, query);
  }
}