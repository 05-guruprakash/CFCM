"use strict";
var __assign = (this && this.__assign) || function () {
    __assign = Object.assign || function(t) {
        for (var s, i = 1, n = arguments.length; i < n; i++) {
            s = arguments[i];
            for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p))
                t[p] = s[p];
        }
        return t;
    };
    return __assign.apply(this, arguments);
};
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g = Object.create((typeof Iterator === "function" ? Iterator : Object).prototype);
    return g.next = verb(0), g["throw"] = verb(1), g["return"] = verb(2), typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
Object.defineProperty(exports, "__esModule", { value: true });
var client_1 = require("@prisma/client");
var bcrypt = require("bcryptjs");
var prisma = new client_1.PrismaClient();
function main() {
    return __awaiter(this, void 0, void 0, function () {
        var hash, dept, classGroup, facilityNames, facilities, _i, facilityNames_1, name_1, _a, _b, building, rooms, _c, rooms_1, r, users, _d, users_1, u, _e, _f, periods_1, subjects_1, data;
        var _g, _h;
        return __generator(this, function (_j) {
            switch (_j.label) {
                case 0:
                    hash = function (p) { return bcrypt.hash(p, 10); };
                    return [4 /*yield*/, prisma.department.upsert({
                            where: { code: 'IT' },
                            update: {},
                            create: { name: 'Information Technology', code: 'IT' },
                        })];
                case 1:
                    dept = _j.sent();
                    return [4 /*yield*/, prisma.classGroup.upsert({
                            where: { departmentId_year_section: { departmentId: dept.id, year: 3, section: 'A' } },
                            update: {},
                            create: { name: 'III IT A', year: 3, section: 'A', departmentId: dept.id },
                        })];
                case 2:
                    classGroup = _j.sent();
                    facilityNames = ['Projector', 'AC', 'Smart Board', 'Mic System'];
                    facilities = {};
                    _i = 0, facilityNames_1 = facilityNames;
                    _j.label = 3;
                case 3:
                    if (!(_i < facilityNames_1.length)) return [3 /*break*/, 6];
                    name_1 = facilityNames_1[_i];
                    _a = facilities;
                    _b = name_1;
                    return [4 /*yield*/, prisma.facility.upsert({ where: { name: name_1 }, update: {}, create: { name: name_1 } })];
                case 4:
                    _a[_b] = _j.sent();
                    _j.label = 5;
                case 5:
                    _i++;
                    return [3 /*break*/, 3];
                case 6: return [4 /*yield*/, prisma.building.upsert({
                        where: { code: 'A' },
                        update: {},
                        create: { name: 'Block A', code: 'A' },
                    })];
                case 7:
                    building = _j.sent();
                    rooms = [
                        { name: '101', floor: 1, capacity: 40, f: ['Projector'] },
                        { name: '102', floor: 1, capacity: 60, f: ['Projector', 'AC'] },
                        { name: '201', floor: 2, capacity: 60, f: ['Projector', 'AC', 'Smart Board'] },
                        { name: '204', floor: 2, capacity: 60, f: ['Projector', 'AC', 'Smart Board'] },
                        { name: '301', floor: 3, capacity: 120, f: ['Projector', 'AC', 'Mic System'] },
                    ];
                    _c = 0, rooms_1 = rooms;
                    _j.label = 8;
                case 8:
                    if (!(_c < rooms_1.length)) return [3 /*break*/, 11];
                    r = rooms_1[_c];
                    return [4 /*yield*/, prisma.classroom.upsert({
                            where: { buildingId_name: { buildingId: building.id, name: r.name } },
                            update: {},
                            create: {
                                name: r.name,
                                floor: r.floor,
                                capacity: r.capacity,
                                buildingId: building.id,
                                facilities: { connect: r.f.map(function (n) { return ({ id: facilities[n].id }); }) },
                            },
                        })];
                case 9:
                    _j.sent();
                    _j.label = 10;
                case 10:
                    _c++;
                    return [3 /*break*/, 8];
                case 11:
                    users = [
                        { name: 'Campus Admin', email: 'admin@cfcm.test', password: 'Admin@1234', role: client_1.Role.ADMIN },
                        { name: 'Class Rep', email: 'rep@cfcm.test', password: 'Rep@12345', role: client_1.Role.REPRESENTATIVE, classGroupId: classGroup.id },
                        { name: 'Maintenance Staff', email: 'staff@cfcm.test', password: 'Staff@1234', role: client_1.Role.STAFF },
                    ];
                    _d = 0, users_1 = users;
                    _j.label = 12;
                case 12:
                    if (!(_d < users_1.length)) return [3 /*break*/, 16];
                    u = users_1[_d];
                    _f = (_e = prisma.user).upsert;
                    _g = {
                        where: { email: u.email },
                        update: {}
                    };
                    _h = {
                        name: u.name,
                        email: u.email,
                        role: u.role,
                        classGroupId: u.classGroupId
                    };
                    return [4 /*yield*/, hash(u.password)];
                case 13: return [4 /*yield*/, _f.apply(_e, [(_g.create = (_h.passwordHash = _j.sent(),
                            _h),
                            _g)])];
                case 14:
                    _j.sent();
                    _j.label = 15;
                case 15:
                    _d++;
                    return [3 /*break*/, 12];
                case 16: return [4 /*yield*/, prisma.timetableEntry.count({ where: { classGroupId: classGroup.id } })];
                case 17:
                    if (!((_j.sent()) === 0)) return [3 /*break*/, 19];
                    periods_1 = [
                        { periodNumber: 1, startTime: '09:00', endTime: '09:50' },
                        { periodNumber: 2, startTime: '09:50', endTime: '10:40' },
                        { periodNumber: 3, startTime: '11:00', endTime: '11:50' },
                        { periodNumber: 4, startTime: '14:00', endTime: '14:50' },
                    ];
                    subjects_1 = ['Artificial Intelligence', 'Computer Networks', 'Compiler Design', 'Machine Learning'];
                    data = [1, 2, 3, 4, 5].flatMap(function (day) {
                        return periods_1.map(function (p, i) { return (__assign(__assign({}, p), { classGroupId: classGroup.id, dayOfWeek: day, subject: subjects_1[(i + day) % subjects_1.length], expectedStrength: 55 })); });
                    });
                    return [4 /*yield*/, prisma.timetableEntry.createMany({ data: data })];
                case 18:
                    _j.sent();
                    _j.label = 19;
                case 19:
                    console.log('Seeded. Logins: admin@cfcm.test / rep@cfcm.test / staff@cfcm.test (see seed.ts for passwords)');
                    return [2 /*return*/];
            }
        });
    });
}
main().finally(function () { return prisma.$disconnect(); });
