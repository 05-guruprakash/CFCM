import { Controller, Get } from '@nestjs/common';
import { Auth } from '../common/decorators/auth.decorator';
import { DepartmentsService } from './departments.service';

@Controller('departments')
export class DepartmentsController {
  constructor(private service: DepartmentsService) {}

  @Get()
  @Auth()
  findAll() {
    return this.service.findAll();
  }
}
