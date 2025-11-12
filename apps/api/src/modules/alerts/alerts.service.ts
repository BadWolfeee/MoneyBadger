import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateAlertDto } from './dto/create-alert.dto';

@Injectable()
export class AlertsService {
  constructor(private readonly prisma: PrismaService) {}

  list(userId: string) {
    return this.prisma.alert.findMany({ where: { userId } });
  }

  create(dto: CreateAlertDto, userId: string) {
    return this.prisma.alert.create({ data: { ...dto, userId } });
  }
}

