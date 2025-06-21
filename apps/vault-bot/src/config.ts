export interface BotConfig {
    vaultApiUrl: string;
    loanBookApiUrl: string;
    leverageRatio: number;
    withdrawalBuffer: number;
    maxLoanRate: number;
    pollingInterval: number;
    maxPollingAttempts: number;
}

export const config: BotConfig = {
    vaultApiUrl: process.env.VAULT_API_URL || "http://localhost:3001",
    loanBookApiUrl: process.env.LOAN_BOOK_API_URL || "http://localhost:3002",
    leverageRatio: Number(process.env.LEVERAGE_RATIO) || 3,
    withdrawalBuffer: Number(process.env.WITHDRAWAL_BUFFER) || 0.02,
    maxLoanRate: Number(process.env.MAX_LOAN_RATE) || 0.14,
    pollingInterval: Number(process.env.POLLING_INTERVAL) || 5000,
    maxPollingAttempts: Number(process.env.MAX_POLLING_ATTEMPTS) || 120,
};
