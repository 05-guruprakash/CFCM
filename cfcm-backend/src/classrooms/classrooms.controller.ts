import { Controller, Get, Param, Query } from '@nestjs/common';
import { Auth } from '../common/decorators/auth.decorator';
import { ClassroomsService } from './classrooms.service';
import { AvailabilityQueryDto, ClassroomQueryDto } from './dto/classroom-query.dto';

@Controller('classrooms')
@Auth()
export class ClassroomsController {
  constructor(private classrooms: ClassroomsService) {}

  @Get()
  findAll(@Query() q: ClassroomQueryDto) {
    return this.classrooms.findAll(q);
  }

  /** GET /classrooms/available?startTime=09:00&endTime=09:50&minCapacity=40&facilityIds=id1,id2 */
  @Get('available')
  available(@Query() q: AvailabilityQueryDto) {
    return this.classrooms.findAvailable(q);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.classrooms.findOne(id);
  }
}
