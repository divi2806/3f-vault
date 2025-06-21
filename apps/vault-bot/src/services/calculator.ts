import type { VaultState } from "@3f-vault/shared";
import { config } from "../config";

export enum FlowType {
    NET_DEPOSIT = "NET_DEPOSIT",
    NET_WITHDRAWAL = "NET_WITHDRAWAL",
    NET_ZERO = "NET_ZERO",
}

export interface CalculationResult {
    flowType: FlowType;
    totalDepositsUSD: number;
    totalWithdrawalsValueUSD: number;
    netUSD: number;
    bridgeLoanAmount: number;
    totalInvestmentAmount: number;
    fundSharesAmount?: number;
}

export class Calculator {
    calculate(vaultState: VaultState): CalculationResult {
        // Calculate total deposits
        const totalDepositsUSD = vaultState.queuedDeposits.reduce(
            (sum, deposit) => sum + deposit.amountUSD,
            0,
        );

        // Calculate total withdrawals value in USD
        const totalWithdrawalsShares = vaultState.queuedWithdrawals.reduce(
            (sum, withdrawal) => sum + withdrawal.shares,
            0,
        );
        const totalWithdrawalsValueUSD =
            totalWithdrawalsShares * vaultState.estimatedSharePrice;

        // Apply buffer to withdrawals (2% buffer to protect against price increases)
        const bufferedWithdrawalsUSD =
            totalWithdrawalsValueUSD * (1 + config.withdrawalBuffer);

        // Calculate net USD
        const netUSD = totalDepositsUSD - bufferedWithdrawalsUSD;

        // Determine flow type
        let flowType: FlowType;
        if (netUSD > 0) {
            flowType = FlowType.NET_DEPOSIT;
        } else if (netUSD < 0) {
            flowType = FlowType.NET_WITHDRAWAL;
        } else {
            flowType = FlowType.NET_ZERO;
        }

        // Calculate bridge loan amount based on flow type
        let bridgeLoanAmount = 0;
        let totalInvestmentAmount = 0;
        let fundSharesAmount = 0;

        if (flowType === FlowType.NET_DEPOSIT) {
            totalInvestmentAmount = Math.abs(netUSD) * config.leverageRatio;
            bridgeLoanAmount = totalInvestmentAmount - Math.abs(netUSD);
        } else if (flowType === FlowType.NET_WITHDRAWAL) {
            const morphoLTV = 2 / 3;
            bridgeLoanAmount = Math.abs(netUSD) * morphoLTV;
            fundSharesAmount =
                totalWithdrawalsShares -
                totalDepositsUSD / vaultState.estimatedSharePrice;
        }

        return {
            flowType,
            totalDepositsUSD,
            totalWithdrawalsValueUSD,
            netUSD,
            bridgeLoanAmount,
            totalInvestmentAmount,
            fundSharesAmount,
        };
    }
}
