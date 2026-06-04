export declare enum ApproveAction {
    APPROVE = "APPROVE",
    REJECT = "REJECT"
}
export declare class ApproveLeaveDto {
    action: ApproveAction;
    approverId?: string;
}
