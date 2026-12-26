import {
  Controller,
  Get,
  Post,
  Body,
  UseGuards,
} from '@nestjs/common';
import { InventoryService } from './inventory.service';
import { CreateInventoryMovementDto } from './dto/inventory.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@Controller('inventory')
@UseGuards(JwtAuthGuard, RolesGuard)
export class InventoryController {
  constructor(private readonly inventoryService: InventoryService) {}

  @Get('movements')
  findAll() {
    return this.inventoryService.findAll();
  }

  @Post('movements')
  @Roles('ADMIN', 'OPERATOR')
  createMovement(
    @Body() dto: CreateInventoryMovementDto,
    @CurrentUser() user: any,
  ) {
    return this.inventoryService.createMovement(dto, user.userId);
  }
}
