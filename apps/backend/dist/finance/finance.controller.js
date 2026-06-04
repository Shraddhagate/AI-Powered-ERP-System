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
exports.FinanceController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const finance_service_1 = require("./finance.service");
const create_account_dto_1 = require("./dto/create-account.dto");
const create_journal_dto_1 = require("./dto/create-journal.dto");
const create_transaction_dto_1 = require("./dto/create-transaction.dto");
const tenant_decorator_1 = require("../common/decorators/tenant.decorator");
let FinanceController = class FinanceController {
    constructor(financeService) {
        this.financeService = financeService;
    }
    createAccount(tenantId, dto) {
        return this.financeService.createAccount(tenantId, dto);
    }
    getAccounts(tenantId) {
        return this.financeService.getAccounts(tenantId);
    }
    createJournal(tenantId, dto) {
        return this.financeService.createJournalEntry(tenantId, dto);
    }
    getJournals(tenantId, page, limit) {
        return this.financeService.getJournalEntries(tenantId, page, limit);
    }
    createTransaction(tenantId, dto) {
        return this.financeService.createTransaction(tenantId, dto);
    }
    getTransactions(tenantId, page, limit) {
        return this.financeService.getTransactions(tenantId, page, limit);
    }
    getBalanceSummary(tenantId) {
        return this.financeService.getBalanceSummary(tenantId);
    }
    getBalanceSheet(tenantId) {
        return this.financeService.getBalanceSheet(tenantId);
    }
    getRevenueAnalytics(tenantId, months) {
        return this.financeService.getAnalytics(tenantId, months).then((r) => ({ monthly: r.monthlyTrend, totalRevenue: r.totalRevenue }));
    }
    getExpenseAnalytics(tenantId, months) {
        return this.financeService.getExpenseDistribution(tenantId, months);
    }
    getAnalytics(tenantId, months) {
        return this.financeService.getAnalytics(tenantId, months);
    }
};
exports.FinanceController = FinanceController;
__decorate([
    (0, common_1.Post)('accounts'),
    (0, swagger_1.ApiOperation)({ summary: 'Create chart of account' }),
    __param(0, (0, tenant_decorator_1.TenantId)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, create_account_dto_1.CreateAccountDto]),
    __metadata("design:returntype", void 0)
], FinanceController.prototype, "createAccount", null);
__decorate([
    (0, common_1.Get)('accounts'),
    (0, swagger_1.ApiOperation)({ summary: 'Get chart of accounts' }),
    __param(0, (0, tenant_decorator_1.TenantId)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], FinanceController.prototype, "getAccounts", null);
__decorate([
    (0, common_1.Post)('journal'),
    (0, swagger_1.ApiOperation)({ summary: 'Create journal entry (debit = credit enforced)' }),
    __param(0, (0, tenant_decorator_1.TenantId)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, create_journal_dto_1.CreateJournalDto]),
    __metadata("design:returntype", void 0)
], FinanceController.prototype, "createJournal", null);
__decorate([
    (0, common_1.Get)('journal'),
    (0, swagger_1.ApiOperation)({ summary: 'List journal entries' }),
    __param(0, (0, tenant_decorator_1.TenantId)()),
    __param(1, (0, common_1.Query)('page', new common_1.DefaultValuePipe(1), common_1.ParseIntPipe)),
    __param(2, (0, common_1.Query)('limit', new common_1.DefaultValuePipe(20), common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Number, Number]),
    __metadata("design:returntype", void 0)
], FinanceController.prototype, "getJournals", null);
__decorate([
    (0, common_1.Post)('transactions'),
    (0, swagger_1.ApiOperation)({ summary: 'Create a transaction' }),
    __param(0, (0, tenant_decorator_1.TenantId)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, create_transaction_dto_1.CreateTransactionDto]),
    __metadata("design:returntype", void 0)
], FinanceController.prototype, "createTransaction", null);
__decorate([
    (0, common_1.Get)('transactions'),
    (0, swagger_1.ApiOperation)({ summary: 'List transactions' }),
    __param(0, (0, tenant_decorator_1.TenantId)()),
    __param(1, (0, common_1.Query)('page', new common_1.DefaultValuePipe(1), common_1.ParseIntPipe)),
    __param(2, (0, common_1.Query)('limit', new common_1.DefaultValuePipe(20), common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Number, Number]),
    __metadata("design:returntype", void 0)
], FinanceController.prototype, "getTransactions", null);
__decorate([
    (0, common_1.Get)('reports/balance'),
    (0, swagger_1.ApiOperation)({ summary: 'Balance sheet summary' }),
    __param(0, (0, tenant_decorator_1.TenantId)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], FinanceController.prototype, "getBalanceSummary", null);
__decorate([
    (0, common_1.Get)('balance-sheet'),
    (0, swagger_1.ApiOperation)({ summary: 'Detailed balance sheet (assets, liabilities, equity)' }),
    __param(0, (0, tenant_decorator_1.TenantId)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], FinanceController.prototype, "getBalanceSheet", null);
__decorate([
    (0, common_1.Get)('analytics/revenue'),
    (0, swagger_1.ApiOperation)({ summary: 'Revenue analytics (monthly)' }),
    __param(0, (0, tenant_decorator_1.TenantId)()),
    __param(1, (0, common_1.Query)('months', new common_1.DefaultValuePipe(12), common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Number]),
    __metadata("design:returntype", void 0)
], FinanceController.prototype, "getRevenueAnalytics", null);
__decorate([
    (0, common_1.Get)('analytics/expenses'),
    (0, swagger_1.ApiOperation)({ summary: 'Expense analytics and categories' }),
    __param(0, (0, tenant_decorator_1.TenantId)()),
    __param(1, (0, common_1.Query)('months', new common_1.DefaultValuePipe(12), common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Number]),
    __metadata("design:returntype", void 0)
], FinanceController.prototype, "getExpenseAnalytics", null);
__decorate([
    (0, common_1.Get)('analytics'),
    (0, swagger_1.ApiOperation)({ summary: 'Finance analytics: revenue, expenses, trends' }),
    __param(0, (0, tenant_decorator_1.TenantId)()),
    __param(1, (0, common_1.Query)('months', new common_1.DefaultValuePipe(12), common_1.ParseIntPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Number]),
    __metadata("design:returntype", void 0)
], FinanceController.prototype, "getAnalytics", null);
exports.FinanceController = FinanceController = __decorate([
    (0, swagger_1.ApiTags)('Finance'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Controller)('finance'),
    __metadata("design:paramtypes", [finance_service_1.FinanceService])
], FinanceController);
//# sourceMappingURL=finance.controller.js.map