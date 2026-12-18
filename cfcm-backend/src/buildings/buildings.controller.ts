import { Controller, Get } from '@nestjs/common';
import { Auth } from '../common/decorators/auth.decorator';
import { BuildingsService } from './buildings.service';

@Controller('buildings')
export class BuildingsController {
  constructor(private service: BuildingsService) {}

  @Get()
  @Auth()
  findAll() {
    return this.service.findAll();
  }
}
