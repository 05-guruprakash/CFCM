import { Controller, Get } from '@nestjs/common';
import { Auth } from '../common/decorators/auth.decorator';
import { FacilitiesService } from './facilities.service';

@Controller('facilities')
export class FacilitiesController {
  constructor(private service: FacilitiesService) {}

  @Get()
  @Auth()
  findAll() {
    return this.service.findAll();
  }
}
