import type { VaultState } from "@3f-vault/shared";
import { TransactionType } from "@3f-vault/shared";
import { config } from "../config";
import type { ApiClient } from "../services/api-client";
import type { CalculationResult } from "../services/calculator";
import type { TransactionBroadcaster } from "../services/transaction-broadcaster";

export async function executeNetDepositFlow(
    vaultState: VaultState,
    calculation: CalculationResult,
    apiClient: ApiClient,
    broadcaster: TransactionBroadcaster,
): Promise<void> {
    broadcaster.broadcast({
        type: TransactionType.BRIDGE_LOAN_REQUEST,
        cycleId: vaultState.cycleId,
        amount: calculation.bridgeLoanAmount,
        currency: "USD",
        maxRate: config.maxLoanRate,
    });

    const bookState = await apiClient.pollForLiquidity(
        calculation.bridgeLoanAmount,
    );

    const loanId = `loan_${vaultState.cycleId}_${Date.now()}`;
    broadcaster.broadcast({
        type: TransactionType.BRIDGE_LOAN_CONSUME,
        cycleId: vaultState.cycleId,
        loanId,
        amount: calculation.bridgeLoanAmount,
        rate: bookState.currentYield,
    });

    const totalCapital =
        calculation.totalDepositsUSD + calculation.bridgeLoanAmount;
    broadcaster.broadcast({
        type: TransactionType.SEND_TO_FUND,
        cycleId: vaultState.cycleId,
        asset: "USD",
        amount: totalCapital,
    });
}
