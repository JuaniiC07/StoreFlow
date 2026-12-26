"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const testing_1 = require("@nestjs/testing");
const auth_service_1 = require("./auth.service");
const prisma_service_1 = require("../prisma/prisma.service");
const jwt_1 = require("@nestjs/jwt");
const common_1 = require("@nestjs/common");
const bcrypt = __importStar(require("bcrypt"));
describe('AuthService', () => {
    let service;
    let prisma;
    let jwt;
    const mockPrismaService = {
        user: {
            findUnique: jest.fn(),
        },
    };
    const mockJwtService = {
        signAsync: jest.fn(),
    };
    beforeEach(async () => {
        const module = await testing_1.Test.createTestingModule({
            providers: [
                auth_service_1.AuthService,
                { provide: prisma_service_1.PrismaService, useValue: mockPrismaService },
                { provide: jwt_1.JwtService, useValue: mockJwtService },
            ],
        }).compile();
        service = module.get(auth_service_1.AuthService);
        prisma = module.get(prisma_service_1.PrismaService);
        jwt = module.get(jwt_1.JwtService);
    });
    it('should be defined', () => {
        expect(service).toBeDefined();
    });
    describe('login', () => {
        it('should throw UnauthorizedException if user not found', async () => {
            mockPrismaService.user.findUnique.mockResolvedValue(null);
            await expect(service.login({ email: 'test@example.com', password: 'password' })).rejects.toThrow(common_1.UnauthorizedException);
        });
        it('should throw UnauthorizedException if password does not match', async () => {
            mockPrismaService.user.findUnique.mockResolvedValue({
                id: '1',
                email: 'test@example.com',
                password: 'hashedPassword',
                isActive: true,
            });
            jest.spyOn(bcrypt, 'compare').mockImplementation(() => Promise.resolve(false));
            await expect(service.login({ email: 'test@example.com', password: 'wrongPassword' })).rejects.toThrow(common_1.UnauthorizedException);
        });
        it('should throw UnauthorizedException if user is inactive', async () => {
            mockPrismaService.user.findUnique.mockResolvedValue({
                id: '1',
                email: 'test@example.com',
                password: 'hashedPassword',
                isActive: false,
            });
            jest.spyOn(bcrypt, 'compare').mockImplementation(() => Promise.resolve(true));
            await expect(service.login({ email: 'test@example.com', password: 'password' })).rejects.toThrow(common_1.UnauthorizedException);
        });
        it('should return token and user data on successful login', async () => {
            const mockUser = {
                id: '1',
                email: 'test@example.com',
                password: 'hashedPassword',
                firstName: 'John',
                lastName: 'Doe',
                isActive: true,
                role: { name: 'ADMIN' },
            };
            mockPrismaService.user.findUnique.mockResolvedValue(mockUser);
            jest.spyOn(bcrypt, 'compare').mockImplementation(() => Promise.resolve(true));
            mockJwtService.signAsync.mockResolvedValue('jwt-token');
            const result = await service.login({ email: 'test@example.com', password: 'password' });
            expect(result).toEqual({
                access_token: 'jwt-token',
                user: {
                    id: '1',
                    email: 'test@example.com',
                    firstName: 'John',
                    lastName: 'Doe',
                    role: 'ADMIN',
                },
            });
        });
    });
});
//# sourceMappingURL=auth.service.spec.js.map