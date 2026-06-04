"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.LeaveController = void 0;
const common_1 = require("@nestjs/common");
const leave_service_1 = require("./leave.service");
const create_leave_request_dto_1 = require("./dto/create-leave-request.dto");
const approve_leave_dto_1 = require("./dto/approve-leave.dto");
const jwt_auth_guard_1 = require("../common/guards/jwt-auth.guard");
const tenant_decorator_1 = require("../common/decorators/tenant.decorator");
let LeaveController = class LeaveController {
    constructor(svc) {
        this.svc = svc;
    }
    getTypes(tenantId) {
        return this.svc.getLeaveTypes(tenantId);
    }
    getBalances(tenantId, employeeId) {
        return this.svc.getBalances(tenantId, employeeId);
    }
    listRequests(tenantId, employeeId) {
        return this.svc.listRequests(tenantId, employeeId);
    }
    getRequest(tenantId, id) {
        return this.svc.getRequest(tenantId, id);
    }
    createRequest(tenantId, dto) {
        return this.svc.createRequest(tenantId, dto);
    }
    approveRequest(tenantId, id, dto) {
        return this.svc.approveRequest(tenantId, id, dto);
    }
};
exports.LeaveController = LeaveController;
__decorate([
    (0, common_1.Get)('types'),
    __param(0, (0, tenant_decorator_1.TenantId)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], LeaveController.prototype, "getTypes", null);
__decorate([
    (0, common_1.Get)('balances'),
    __param(0, (0, tenant_decorator_1.TenantId)()),
    __param(1, (0, common_1.Query)('employeeId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], LeaveController.prototype, "getBalances", null);
__decorate([
    (0, common_1.Get)('requests'),
    __param(0, (0, tenant_decorator_1.TenantId)()),
    __param(1, (0, common_1.Query)('employeeId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], LeaveController.prototype, "listRequests", null);
__decorate([
    (0, common_1.Get)('requests/:id'),
    __param(0, (0, tenant_decorator_1.TenantId)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], LeaveController.prototype, "getRequest", null);
__decorate([
    (0, common_1.Post)('requests'),
    __param(0, (0, tenant_decorator_1.TenantId)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, create_leave_request_dto_1.CreateLeaveRequestDto]),
    __metadata("design:returntype", void 0)
], LeaveController.prototype, "createRequest", null);
__decorate([
    (0, common_1.Patch)('requests/:id/action'),
    __param(0, (0, tenant_decorator_1.TenantId)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, approve_leave_dto_1.ApproveLeaveDto]),
    __metadata("design:returntype", void 0)
], LeaveController.prototype, "approveRequest", null);
exports.LeaveController = LeaveController = __decorate([
    (0, common_1.Controller)('hr/leave'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __metadata("design:paramtypes", [leave_service_1.LeaveService])
], LeaveController);
//# sourceMappingURL=leave.controller.js.map