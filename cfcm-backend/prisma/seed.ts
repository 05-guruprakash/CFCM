import { PrismaClient, Role } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import { campusNow, toInstant } from '../src/common/utils/time.util';

const prisma = new PrismaClient();

// One faculty member per subject
const FACULTY_BY_SUBJECT: Record<string, { name: string; email: string }> = {
  'Artificial Intelligence': { name: 'Dr. Kumar', email: 'kumar@cfcm.test' },
  'Computer Networks': { name: 'Ms. Priya', email: 'priya@cfcm.test' },
  'Compiler Design': { name: 'Mr. Ravi', email: 'ravi@cfcm.test' },
  'Machine Learning': { name: 'Dr. Anitha', email: 'anitha@cfcm.test' },
  'Signals and Systems': { name: 'Dr. Suresh', email: 'suresh@cfcm.test' },
  'Digital Electronics': { name: 'Ms. Lakshmi', email: 'lakshmi@cfcm.test' },
  Networks: { name: 'Mr. Arun', email: 'arun@cfcm.test' },
  Microprocessors: { name: 'Dr. Meena', email: 'meena@cfcm.test' },
};

async function main() {
  const hash = (p: string) => bcrypt.hash(p, 10);

  const dept = await prisma.department.upsert({
    where: { code: 'IT' },
    update: {},
    create: { name: 'Information Technology', code: 'IT' },
  });
  const classGroup = await prisma.classGroup.upsert({
    where: { departmentId_year_section: { departmentId: dept.id, year: 3, section: 'A' } },
    update: {},
    create: { name: 'III IT A', year: 3, section: 'A', departmentId: dept.id },
  });
  const eceDepartment = await prisma.department.upsert({
    where: { code: 'ECE' },
    update: {},
    create: { name: 'Electronics and Communication', code: 'ECE' },
  });
  const eceClassGroup = await prisma.classGroup.upsert({
    where: { departmentId_year_section: { departmentId: eceDepartment.id, year: 2, section: 'B' } },
    update: {},
    create: { name: 'II ECE B', year: 2, section: 'B', departmentId: eceDepartment.id },
  });

  const facilityNames = ['Projector', 'AC', 'Smart Board', 'Mic System', 'Whiteboard', 'Wi-Fi', 'Computers'];
  const facilities: Record<string, { id: string }> = {};
  for (const name of facilityNames) {
    facilities[name] = await prisma.facility.upsert({ where: { name }, update: {}, create: { name } });
  }

  const buildings: Record<string, { id: string }> = {};
  for (const [code, name] of [['A', 'Block A'], ['B', 'Science Block'], ['C', 'Technology Block']]) {
    buildings[code] = await prisma.building.upsert({
      where: { code },
      update: {},
      create: { name, code },
    });
  }

  const rooms = [
    { building: 'A', name: '101', floor: 1, capacity: 40, f: ['Projector', 'Whiteboard', 'Wi-Fi'] },
    { building: 'A', name: '102', floor: 1, capacity: 60, f: ['Projector', 'AC', 'Wi-Fi'] },
    { building: 'A', name: '201', floor: 2, capacity: 60, f: ['Projector', 'AC', 'Smart Board'] },
    { building: 'A', name: '204', floor: 2, capacity: 60, f: ['Projector', 'AC', 'Smart Board'] },
    { building: 'A', name: '301', floor: 3, capacity: 120, f: ['Projector', 'AC', 'Mic System'] },
    { building: 'B', name: 'B101', floor: 1, capacity: 40, f: ['Whiteboard', 'Wi-Fi'] },
    { building: 'B', name: 'B102', floor: 1, capacity: 50, f: ['Projector', 'Computers', 'Wi-Fi'] },
    { building: 'B', name: 'B201', floor: 2, capacity: 80, f: ['Projector', 'AC', 'Mic System'] },
    { building: 'B', name: 'B202', floor: 2, capacity: 32, f: ['Computers', 'Wi-Fi'] },
    { building: 'C', name: 'C101', floor: 1, capacity: 60, f: ['Projector', 'AC', 'Smart Board'] },
    { building: 'C', name: 'C201', floor: 2, capacity: 45, f: ['Computers', 'Wi-Fi', 'Whiteboard'] },
    { building: 'C', name: 'C301', floor: 3, capacity: 100, f: ['Projector', 'AC', 'Mic System'] },
  ];
  for (const r of rooms) {
    await prisma.classroom.upsert({
      where: { buildingId_name: { buildingId: buildings[r.building].id, name: r.name } },
      update: {},
      create: {
        name: r.name,
        floor: r.floor,
        capacity: r.capacity,
        buildingId: buildings[r.building].id,
        facilities: { connect: r.f.map((n) => ({ id: facilities[n].id })) },
      },
    });
  }

  const users: { name: string; email: string; password: string; role: Role; classGroupId?: string }[] = [
    { name: 'Campus Admin', email: 'admin@cfcm.test', password: 'Admin@1234', role: Role.ADMIN },
    { name: 'Class Rep', email: 'rep@cfcm.test', password: 'Rep@12345', role: Role.REPRESENTATIVE, classGroupId: classGroup.id },
    { name: 'ECE Class Rep', email: 'rep2@cfcm.test', password: 'Rep2@12345', role: Role.REPRESENTATIVE, classGroupId: eceClassGroup.id },
    { name: 'Maintenance Staff 1', email: 'staff@cfcm.test', password: 'Staff@1234', role: Role.STAFF },
    { name: 'Maintenance Staff 2', email: 'staff2@cfcm.test', password: 'Staff2@1234', role: Role.STAFF },
    ...Object.values(FACULTY_BY_SUBJECT).map((f) => ({
      name: f.name,
      email: f.email,
      password: 'Faculty@1234',
      role: Role.FACULTY,
    })),
  ];
  const seededUsers: Record<string, { id: string }> = {};
  for (const u of users) {
    seededUsers[u.email] = await prisma.user.upsert({
      where: { email: u.email },
      update: {},
      create: {
        name: u.name,
        email: u.email,
        role: u.role,
        classGroupId: u.classGroupId,
        passwordHash: await hash(u.password),
      },
    });
  }

  // Sample timetable Mon-Fri, 4 morning/afternoon periods (created only if empty)
  const classSchedules = [
    { classGroupId: classGroup.id, strength: 55, subjects: ['Artificial Intelligence', 'Computer Networks', 'Compiler Design', 'Machine Learning'] },
    { classGroupId: eceClassGroup.id, strength: 42, subjects: ['Signals and Systems', 'Digital Electronics', 'Networks', 'Microprocessors'] },
  ];
  for (const schedule of classSchedules) {
    if ((await prisma.timetableEntry.count({ where: { classGroupId: schedule.classGroupId } })) === 0) {
      const periods = [
        { periodNumber: 1, startTime: '09:00', endTime: '09:50' },
        { periodNumber: 2, startTime: '09:50', endTime: '10:40' },
        { periodNumber: 3, startTime: '11:00', endTime: '11:50' },
        { periodNumber: 4, startTime: '14:00', endTime: '14:50' },
      ];
      const data = [1, 2, 3, 4, 5].flatMap((day) =>
        periods.map((p, i) => ({
          ...p,
          classGroupId: schedule.classGroupId,
          dayOfWeek: day,
          subject: schedule.subjects[(i + day) % schedule.subjects.length],
          expectedStrength: schedule.strength,
        })),
      );
      await prisma.timetableEntry.createMany({ data });
    }

    // Link every period to its faculty user (also fixes entries that already exist)
    for (const subject of schedule.subjects) {
      const f = FACULTY_BY_SUBJECT[subject];
      await prisma.timetableEntry.updateMany({
        where: { classGroupId: schedule.classGroupId, subject },
        data: { facultyId: seededUsers[f.email].id, faculty: f.name },
      });
    }
  }

  const campusDate = campusNow().date;
  const nextClassDate = new Date(`${campusDate}T00:00:00.000Z`);
  nextClassDate.setUTCDate(nextClassDate.getUTCDate() + 1);
  while (nextClassDate.getUTCDay() === 0 || nextClassDate.getUTCDay() === 6) {
    nextClassDate.setUTCDate(nextClassDate.getUTCDate() + 1);
  }
  const bookingDate = nextClassDate.toISOString().slice(0, 10);
  const bookingDay = nextClassDate.getUTCDay() || 7;
  const bookingEntry = await prisma.timetableEntry.findFirst({
    where: { classGroupId: classGroup.id, dayOfWeek: bookingDay, periodNumber: 1 },
  });
  const bookingClassroom = await prisma.classroom.findUnique({
    where: { buildingId_name: { buildingId: buildings.A.id, name: '101' } },
  });
  if (bookingEntry && bookingClassroom) {
    const existingBooking = await prisma.booking.findFirst({
      where: {
        requestedById: seededUsers['rep@cfcm.test'].id,
        timetableEntryId: bookingEntry.id,
        date: bookingDate,
      },
    });
    if (!existingBooking) {
      await prisma.booking.create({
        data: {
          classroomId: bookingClassroom.id,
          classGroupId: classGroup.id,
          requestedById: seededUsers['rep@cfcm.test'].id,
          timetableEntryId: bookingEntry.id,
          date: bookingDate,
          startAt: toInstant(bookingDate, bookingEntry.startTime),
          endAt: toInstant(bookingDate, bookingEntry.endTime),
        },
      });
    }
  }

  const issueClassroom = await prisma.classroom.findUnique({
    where: { buildingId_name: { buildingId: buildings.A.id, name: '102' } },
  });
  if (issueClassroom) {
    const examples = [
      { title: 'Projector image is flickering', category: 'IT_EQUIPMENT' as const, priority: 'MEDIUM' as const },
      { title: 'Air conditioning is not cooling', category: 'AC' as const, priority: 'HIGH' as const },
    ];
    for (const example of examples) {
      const alreadySeeded = await prisma.maintenanceIssue.findFirst({
        where: { title: example.title, reportedById: seededUsers['rep@cfcm.test'].id },
      });
      if (!alreadySeeded) {
        await prisma.maintenanceIssue.create({
          data: {
            classroomId: issueClassroom.id,
            reportedById: seededUsers['rep@cfcm.test'].id,
            title: example.title,
            description: 'Seeded development example for the representative complaint list.',
            category: example.category,
            priority: example.priority,
          },
        });
      }
    }
  }

  console.log(
    'Seeded development data. Demo users: admin/rep/rep2/staff/staff2@cfcm.test and faculty kumar/priya/ravi/anitha/suresh/lakshmi/arun/meena@cfcm.test (development-only passwords; see seed.ts).',
  );
}

main().finally(() => prisma.$disconnect());