import { IsEnum, IsOptional, IsUUID } from 'class-validator';

export enum ApproveAction {
  APPROVE = 'APPROVE',
  REJECT = 'REJECT',
}

export class ApproveLeaveDto {
  @IsEnum(ApproveAction)
  action: ApproveAction;

  @IsOptional()
  @IsUUID()
  approverId?: string;
}
