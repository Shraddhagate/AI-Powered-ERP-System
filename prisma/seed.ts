import 'dotenv/config';
import { PrismaClient, Role, AccountType, TransactionType } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Tenant
  const tenant = await prisma.tenant.upsert({
    where: { slug: 'acme' },
    update: {},
    create: { name: 'Acme Corporation', slug: 'acme', plan: 'pro' },
  });
  console.log(`✅ Tenant: ${tenant.name} (${tenant.slug})`);

  // Admin user
  const hash = await bcrypt.hash('Admin123!', 12);
  const admin = await prisma.user.upsert({
    where: { email_tenantId: { email: 'admin@acme.com', tenantId: tenant.id } },
    update: {},
    create: {
      email: 'admin@acme.com',
      password: hash,
      firstName: 'Sarah',
      lastName: 'Admin',
      role: Role.ADMIN,
      tenantId: tenant.id,
    },
  });
  console.log(`✅ Admin: ${admin.email}`);

  // Departments
  const [eng, hr, finance, ops] = await Promise.all(
    ['Engineering', 'Human Resources', 'Finance', 'Operations'].map((name) =>
      prisma.department.upsert({
        where: { id: `dept-${name.toLowerCase().replace(/ /g, '-')}-${tenant.id}` },
        update: {},
        create: { id: `dept-${name.toLowerCase().replace(/ /g, '-')}-${tenant.id}`, name, tenantId: tenant.id },
      }).catch(() =>
        prisma.department.create({ data: { name, tenantId: tenant.id } }),
      ),
    ),
  );
  console.log('✅ Departments created');

  // Employees
  const employees = await Promise.all(
    [
      { code: 'EMP-001', first: 'Alice', last: 'Johnson', email: 'alice@acme.com', pos: 'Senior Engineer', salary: 95000, deptId: eng.id },
      { code: 'EMP-002', first: 'Bob', last: 'Smith', email: 'bob@acme.com', pos: 'Product Manager', salary: 85000, deptId: ops.id },
      { code: 'EMP-003', first: 'Carol', last: 'Williams', email: 'carol@acme.com', pos: 'HR Specialist', salary: 65000, deptId: hr.id },
    ].map(({ code, first, last, email, pos, salary, deptId }) =>
      prisma.employee.upsert({
        where: { employeeCode_tenantId: { employeeCode: code, tenantId: tenant.id } },
        update: {},
        create: {
          employeeCode: code,
          firstName: first,
          lastName: last,
          email,
          position: pos,
          salary,
          hireDate: new Date('2022-01-15'),
          departmentId: deptId,
          tenantId: tenant.id,
        },
      }),
    ),
  );
  console.log(`✅ ${employees.length} employees created`);


  // Chart of Accounts (Enhanced with detailed categories)
  const accounts = await Promise.all(
    [
      // Assets
      { code: '1000', name: 'Cash', type: AccountType.ASSET },
      { code: '1100', name: 'Accounts Receivable', type: AccountType.ASSET },
      { code: '1200', name: 'Inventory', type: AccountType.ASSET },
      { code: '1500', name: 'Equipment', type: AccountType.ASSET },
      // Liabilities
      { code: '2000', name: 'Accounts Payable', type: AccountType.LIABILITY },
      { code: '2100', name: 'Short-term Debt', type: AccountType.LIABILITY },
      { code: '2500', name: 'Accrued Expenses', type: AccountType.LIABILITY },
      // Equity
      { code: '3000', name: 'Owner Equity', type: AccountType.EQUITY },
      { code: '3100', name: 'Retained Earnings', type: AccountType.EQUITY },
      // Revenue
      { code: '4000', name: 'Sales Revenue', type: AccountType.REVENUE },
      { code: '4100', name: 'Service Revenue', type: AccountType.REVENUE },
      // Expenses
      { code: '5100', name: 'Salary Expense', type: AccountType.EXPENSE },
      { code: '5200', name: 'Infrastructure Expense', type: AccountType.EXPENSE },
      { code: '5300', name: 'Marketing Expense', type: AccountType.EXPENSE },
      { code: '5400', name: 'Operations Expense', type: AccountType.EXPENSE },
      { code: '5500', name: 'Utilities', type: AccountType.EXPENSE },
    ].map(({ code, name, type }) =>
      prisma.account.upsert({
        where: { code_tenantId: { code, tenantId: tenant.id } },
        update: {},
        create: { code, name, type, tenantId: tenant.id },
      }),
    ),
  );
  console.log(`✅ ${accounts.length} accounts created`);

  // Transactions (12 months of data for charts)
  const now = new Date();
  const txData = [];
  for (let m = 11; m >= 0; m--) {
    const date = new Date(now.getFullYear(), now.getMonth() - m, 15);
    txData.push(
      { ref: `INC-${m}`, type: TransactionType.INCOME, amount: 50000 + Math.random() * 30000, desc: 'Monthly Revenue', date },
      { ref: `EXP-${m}`, type: TransactionType.EXPENSE, amount: 20000 + Math.random() * 10000, desc: 'Operating Costs', date },
    );
  }
  await prisma.transaction.createMany({
    data: txData.map(({ ref, type, amount, desc, date }) => ({
      reference: ref,
      type,
      amount,
      description: desc,
      date,
      tenantId: tenant.id,
    })),
    skipDuplicates: true,
  });
  console.log(`✅ ${txData.length} transactions seeded`);

  // Payroll records (create last 3 monthly payrolls per employee)
  const payrolls = [];
  for (const emp of employees) {
    for (let i = 2; i >= 0; i--) {
      const start = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const end = new Date(now.getFullYear(), now.getMonth() - i + 1, 0);
      const basicMonthly = Number(Number(emp.salary).toFixed(2)) / 12;
      const deductions = Math.round((basicMonthly * (0.05 + Math.random() * 0.05)) * 100) / 100; // 5-10%
      const bonus = Math.round((Math.random() < 0.25 ? basicMonthly * (0.05 + Math.random() * 0.15) : 0) * 100) / 100; // occasional bonus
      const net = Math.round((basicMonthly - deductions + bonus) * 100) / 100;
      payrolls.push({
        employeeId: emp.id,
        tenantId: tenant.id,
        periodStart: start,
        periodEnd: end,
        basic: basicMonthly,
        deductions,
        bonus,
        netSalary: net,
      });
    }
  }
  if (payrolls.length) {
    for (const p of payrolls) {
      await prisma.payroll.create({ data: p });
    }
    console.log(`✅ ${payrolls.length} payroll records created`);
  }

  // Leave types
  const [sickType, casualType, paidType] = await Promise.all([
    prisma.leaveType.upsert({ where: { name_tenantId: { name: 'Sick', tenantId: tenant.id } }, update: {}, create: { name: 'Sick', defaultDays: 10, tenantId: tenant.id } }).catch(() => prisma.leaveType.create({ data: { name: 'Sick', defaultDays: 10, tenantId: tenant.id } })),
    prisma.leaveType.upsert({ where: { name_tenantId: { name: 'Casual', tenantId: tenant.id } }, update: {}, create: { name: 'Casual', defaultDays: 7, tenantId: tenant.id } }).catch(() => prisma.leaveType.create({ data: { name: 'Casual', defaultDays: 7, tenantId: tenant.id } })),
    prisma.leaveType.upsert({ where: { name_tenantId: { name: 'Paid', tenantId: tenant.id } }, update: {}, create: { name: 'Paid', defaultDays: 14, tenantId: tenant.id } }).catch(() => prisma.leaveType.create({ data: { name: 'Paid', defaultDays: 14, tenantId: tenant.id } })),
  ]);
  console.log('✅ Leave types seeded');

  // Leave balances per employee (initialize with defaultDays)
  for (const emp of employees) {
    await Promise.all([
      prisma.leaveBalance.upsert({
        where: { employeeId_leaveTypeId_tenantId: { employeeId: emp.id, leaveTypeId: sickType.id, tenantId: tenant.id } },
        update: {},
        create: { employeeId: emp.id, leaveTypeId: sickType.id, tenantId: tenant.id, balance: sickType.defaultDays },
      }).catch(() => prisma.leaveBalance.create({ data: { employeeId: emp.id, leaveTypeId: sickType.id, tenantId: tenant.id, balance: sickType.defaultDays } })),
      prisma.leaveBalance.upsert({
        where: { employeeId_leaveTypeId_tenantId: { employeeId: emp.id, leaveTypeId: casualType.id, tenantId: tenant.id } },
        update: {},
        create: { employeeId: emp.id, leaveTypeId: casualType.id, tenantId: tenant.id, balance: casualType.defaultDays },
      }).catch(() => prisma.leaveBalance.create({ data: { employeeId: emp.id, leaveTypeId: casualType.id, tenantId: tenant.id, balance: casualType.defaultDays } })),
      prisma.leaveBalance.upsert({
        where: { employeeId_leaveTypeId_tenantId: { employeeId: emp.id, leaveTypeId: paidType.id, tenantId: tenant.id } },
        update: {},
        create: { employeeId: emp.id, leaveTypeId: paidType.id, tenantId: tenant.id, balance: paidType.defaultDays },
      }).catch(() => prisma.leaveBalance.create({ data: { employeeId: emp.id, leaveTypeId: paidType.id, tenantId: tenant.id, balance: paidType.defaultDays } })),
    ]);
  }
  console.log('✅ Leave balances initialized');

  // Sample leave requests
  const leaveRequests = [
    {
      employeeId: employees[0].id,
      leaveTypeId: sickType.id,
      tenantId: tenant.id,
      startDate: new Date(now.getFullYear(), now.getMonth(), 2),
      endDate: new Date(now.getFullYear(), now.getMonth(), 4),
      days: 3,
      reason: 'Flu and rest',
      status: 'APPROVED',
      approverId: admin.id,
      approvedAt: new Date(now.getFullYear(), now.getMonth(), 1),
    },
    {
      employeeId: employees[1].id,
      leaveTypeId: casualType.id,
      tenantId: tenant.id,
      startDate: new Date(now.getFullYear(), now.getMonth(), 10),
      endDate: new Date(now.getFullYear(), now.getMonth(), 10),
      days: 1,
      reason: 'Personal errand',
      status: 'PENDING',
    },
    {
      employeeId: employees[2].id,
      leaveTypeId: paidType.id,
      tenantId: tenant.id,
      startDate: new Date(now.getFullYear(), now.getMonth() - 1, 15),
      endDate: new Date(now.getFullYear(), now.getMonth() - 1, 16),
      days: 2,
      reason: 'Family event',
      status: 'REJECTED',
      approverId: admin.id,
      approvedAt: new Date(now.getFullYear(), now.getMonth() - 1, 14),
    },
  ];

  for (const lr of leaveRequests) {
    await prisma.leaveRequest.create({ data: lr as any });
  }
  console.log('✅ Sample leave requests created');

  // Supplier
  const supplier = await prisma.supplier.create({
    data: {
      name: 'TechParts Global',
      email: 'orders@techparts.com',
      phone: '+1-555-0100',
      tenantId: tenant.id,
    },
  });

  // Clear existing StockMovements to prevent compounding on repeated runs
  await prisma.stockMovement.deleteMany({});

  // Products + Inventory
  const productData = [
    { sku: 'MOUSE-001', name: 'Wireless Mouse', price: 49.99, cost: 18.0, reorder: 20, qty: 150 },
    { sku: 'KB-001', name: 'Mechanical Keyboard', price: 129.99, cost: 55.0, reorder: 15, qty: 75 },
    { sku: 'MON-24', name: '24" Monitor', price: 299.99, cost: 180.0, reorder: 5, qty: 8 },
    { sku: 'HDMI-2M', name: 'HDMI Cable 2m', price: 12.99, cost: 3.0, reorder: 50, qty: 12 },
  ];
  for (const p of productData) {
    const product = await prisma.product.upsert({
      where: { sku_tenantId: { sku: p.sku, tenantId: tenant.id } },
      update: {},
      create: {
        sku: p.sku,
        name: p.name,
        price: p.price,
        cost: p.cost,
        reorderPoint: p.reorder,
        category: 'Electronics',
        supplierId: supplier.id,
        tenantId: tenant.id,
      },
    });
    
    await prisma.inventory.upsert({
      where: { productId: product.id },
      update: {},
      create: { productId: product.id, quantity: p.qty, tenantId: tenant.id },
    });

    // Seed 6 months of historical stock movements
    const movements = [];
    for (let m = 5; m >= 0; m--) {
      const date = new Date(now.getFullYear(), now.getMonth() - m, 10);
      
      // Stock IN (Procurement)
      movements.push({
        productId: product.id,
        quantity: Math.floor(50 + Math.random() * 50),
        type: 'IN' as const,
        reason: 'Restock Procurement',
        reference: `PO-${p.sku}-${m}`,
        tenantId: tenant.id,
        createdAt: date,
      });

      // Stock OUT (Sales)
      const salesDate = new Date(now.getFullYear(), now.getMonth() - m, 20);
      movements.push({
        productId: product.id,
        quantity: Math.floor(30 + Math.random() * 40),
        type: 'OUT' as const,
        reason: 'Sales Shipment',
        reference: `SO-${p.sku}-${m}`,
        tenantId: tenant.id,
        createdAt: salesDate,
      });
    }

    for (const mv of movements) {
      await prisma.stockMovement.create({ data: mv });
    }
  }
  console.log(`✅ ${productData.length} products + inventory + historical stock movements created`);

  console.log('\n🎉 Seed complete!');
  console.log('━'.repeat(40));
  console.log('Login: admin@acme.com / Admin123!');
  console.log('Workspace: acme');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
