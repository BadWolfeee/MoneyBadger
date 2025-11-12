import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateAccountDto } from './dto/create-account.dto';

@Injectable()
export class AccountsService {
  constructor(private readonly prisma: PrismaService) {}

  async list(userId?: string) {
    return this.prisma.account.findMany({
      where: userId ? { userId } : undefined,
      include: { institution: true },
    });
  }

  async create(dto: CreateAccountDto, userId: string) {
    return this.prisma.account.create({ data: { ...dto, userId } });
  }
}
