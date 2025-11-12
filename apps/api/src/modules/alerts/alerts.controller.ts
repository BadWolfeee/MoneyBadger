import { Body, Controller, Get, Post } from '@nestjs/common';
import { AlertsService } from './alerts.service';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CreateAlertDto } from './dto/create-alert.dto';
import { CurrentUser } from '../auth/current-user.decorator';

@ApiTags('alerts')
@ApiBearerAuth()
@Controller('alerts')
export class AlertsController {
  constructor(private readonly svc: AlertsService) {}

  @Get()
  list(@CurrentUser() user?: { sub: string }) {
    return this.svc.list(user?.sub!);
  }

  @Post()
  create(@Body() dto: CreateAlertDto, @CurrentUser() user?: { sub: string }) {
    return this.svc.create(dto, user?.sub!);
  }
}

