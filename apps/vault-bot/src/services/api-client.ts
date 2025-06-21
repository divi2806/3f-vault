import type { LoanBookState, VaultState } from "@3f-vault/shared";
import { config } from "../config";

export class ApiClient {
    async fetchVaultState(): Promise<VaultState> {
        console.log(`[API] Fetching vault state from ${config.vaultApiUrl}`);
        const response = await fetch(`${config.vaultApiUrl}/vault/state`);
        if (!response.ok) {
            throw new Error(
                `Failed to fetch vault state: ${response.statusText}`,
            );
        }
        const data = await response.json() as VaultState;
        console.log(`[API] Vault state: ${data.queuedDeposits.length} deposits, ${data.queuedWithdrawals.length} withdrawals`);
        return data;
    }

    async fetchLoanBookState(): Promise<LoanBookState> {
        const response = await fetch(`${config.loanBookApiUrl}/book/state`);
        if (!response.ok) {
            throw new Error(
                `Failed to fetch loan book state: ${response.statusText}`,
            );
        }
        return response.json() as Promise<LoanBookState>;
    }

    async pollForLiquidity(requiredAmount: number): Promise<LoanBookState> {
        console.log(`[POLL] Starting to poll for liquidity: $${requiredAmount.toFixed(2)} required`);
        let attempts = 0;
        while (attempts < config.maxPollingAttempts) {
            const bookState = await this.fetchLoanBookState();

            const hasLiquidity = bookState.availableLiquidity >= requiredAmount;
            const acceptableYield =
                bookState.currentYield <= config.maxLoanRate;

            console.log(`[POLL] Attempt ${attempts + 1}: Liquidity: $${bookState.availableLiquidity.toFixed(0)}, Yield: ${(bookState.currentYield * 100).toFixed(1)}%`);

            if (hasLiquidity && acceptableYield) {
                console.log(`[POLL] Success! Liquidity and yield requirements met`);
                return bookState;
            }

            const issues = [];
            if (!hasLiquidity) issues.push(`need $${(requiredAmount - bookState.availableLiquidity).toFixed(0)} more`);
            if (!acceptableYield) issues.push(`yield too high (max: ${(config.maxLoanRate * 100).toFixed(0)}%)`);
            console.log(`[POLL] Waiting... ${issues.join(', ')}`);

            attempts++;
            if (attempts < config.maxPollingAttempts) {
                await new Promise((resolve) =>
                    setTimeout(resolve, config.pollingInterval),
                );
            }
        }

        throw new Error(
            `Failed to secure loan after ${attempts} attempts - insufficient liquidity or unacceptable yield`,
        );
    }
}
