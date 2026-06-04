import { TransactionType } from '@prisma/client';
export declare class CreateTransactionDto {
    reference: string;
    type: TransactionType;
    amount: number;
    description: string;
    date: string;
}
