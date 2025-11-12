import { Body, Controller, Get, Post } from '@nestjs/common';
import { AccountsService } from './accounts.service';
import { CreateAccountDto } from './dto/create-account.dto';
import { CurrentUser } from '../auth/current-user.decorator';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

@ApiTags('accounts')
@ApiBearerAuth()
@Controller('accounts')
export class AccountsController {
  constructor(private readonly svc: AccountsService) {}

  @Get()
  list(@CurrentUser() user?: { sub: string }) {
    return this.svc.list(user?.sub);
  }

  @Post()
  create(@Body() dto: CreateAccountDto, @CurrentUser() user?: { sub: string }) {
    return this.svc.create(dto, user?.sub!);
  }
}
