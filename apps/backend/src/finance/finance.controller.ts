import {
  Controller,
  Get,
  Post,
  Body,
  Query,
  ParseIntPipe,
  DefaultValuePipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { FinanceService } from './finance.service';
import { CreateAccountDto } from './dto/create-account.dto';
import { CreateJournalDto } from './dto/create-journal.dto';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { TenantId } from '../common/decorators/tenant.decorator';

@ApiTags('Finance')
@ApiBearerAuth()
@Controller('finance')
export class FinanceController {
  constructor(private financeService: FinanceService) {}

  @Post('accounts')
  @ApiOperation({ summary: 'Create chart of account' })
  createAccount(@TenantId() tenantId: string, @Body() dto: CreateAccountDto) {
    return this.financeService.createAccount(tenantId, dto);
  }

  @Get('accounts')
  @ApiOperation({ summary: 'Get chart of accounts' })
  getAccounts(@TenantId() tenantId: string) {
    return this.financeService.getAccounts(tenantId);
  }

  @Post('journal')
  @ApiOperation({ summary: 'Create journal entry (debit = credit enforced)' })
  createJournal(@TenantId() tenantId: string, @Body() dto: CreateJournalDto) {
    return this.financeService.createJournalEntry(tenantId, dto);
  }

  @Get('journal')
  @ApiOperation({ summary: 'List journal entries' })
  getJournals(
    @TenantId() tenantId: string,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
  ) {
    return this.financeService.getJournalEntries(tenantId, page, limit);
  }

  @Post('transactions')
  @ApiOperation({ summary: 'Create a transaction' })
  createTransaction(@TenantId() tenantId: string, @Body() dto: CreateTransactionDto) {
    return this.financeService.createTransaction(tenantId, dto);
  }

  @Get('transactions')
  @ApiOperation({ summary: 'List transactions' })
  getTransactions(
    @TenantId() tenantId: string,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
  ) {
    return this.financeService.getTransactions(tenantId, page, limit);
  }

  @Get('reports/balance')
  @ApiOperation({ summary: 'Balance sheet summary' })
  getBalanceSummary(@TenantId() tenantId: string) {
    return this.financeService.getBalanceSummary(tenantId);
  }

  @Get('balance-sheet')
  @ApiOperation({ summary: 'Detailed balance sheet (assets, liabilities, equity)' })
  getBalanceSheet(@TenantId() tenantId: string) {
    return this.financeService.getBalanceSheet(tenantId);
  }

  @Get('analytics/revenue')
  @ApiOperation({ summary: 'Revenue analytics (monthly)' })
  getRevenueAnalytics(
    @TenantId() tenantId: string,
    @Query('months', new DefaultValuePipe(12), ParseIntPipe) months: number,
  ) {
    return this.financeService.getAnalytics(tenantId, months).then((r) => ({ monthly: r.monthlyTrend, totalRevenue: r.totalRevenue }));
  }

  @Get('analytics/expenses')
  @ApiOperation({ summary: 'Expense analytics and categories' })
  getExpenseAnalytics(
    @TenantId() tenantId: string,
    @Query('months', new DefaultValuePipe(12), ParseIntPipe) months: number,
  ) {
    return this.financeService.getExpenseDistribution(tenantId, months);
  }

  @Get('analytics')
  @ApiOperation({ summary: 'Finance analytics: revenue, expenses, trends' })
  getAnalytics(
    @TenantId() tenantId: string,
    @Query('months', new DefaultValuePipe(12), ParseIntPipe) months: number,
  ) {
    return this.financeService.getAnalytics(tenantId, months);
  }
}
