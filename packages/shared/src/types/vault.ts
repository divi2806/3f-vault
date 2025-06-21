export interface VaultState {
    cycleId: string;
    leverageRatio: number;
    estimatedSharePrice: number;
    queuedDeposits: QueuedDeposit[];
    queuedWithdrawals: QueuedWithdrawal[];
}

export interface QueuedDeposit {
    id: string;
    amountUSD: number;
}

export interface QueuedWithdrawal {
    id: string;
    shares: number;
}
