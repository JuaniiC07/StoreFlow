import { Controller, Get } from '@nestjs/common';

@Controller()
export class AppController {
  @Get()
  getHello() {
    return {
      name: 'StoreFlow API',
      version: '1.0.0',
      status: 'online',
      docs: '/api/v1'
    };
  }

  @Get('api/v1')
  getApiV1() {
    return {
      name: 'StoreFlow API v1',
      status: 'active',
      endpoints: [
        '/api/v1/auth',
        '/api/v1/categories',
        '/api/v1/products',
        '/api/v1/inventory',
        '/api/v1/customers',
        '/api/v1/suppliers',
        '/api/v1/orders'
      ]
    };
  }
}