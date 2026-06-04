export declare class JournalLineDto {
    debitAccountId?: string;
    creditAccountId?: string;
    amount: number;
    description?: string;
}
export declare class CreateJournalDto {
    reference: string;
    description: string;
    date: string;
    lines: JournalLineDto[];
}
