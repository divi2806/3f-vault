import type { VaultState } from "@3f-vault/shared";

export type ScenarioType = "netDeposit" | "netWithdrawal" | "netZero";

export const scenarios: Record<ScenarioType, VaultState> = {
    // Net Deposit: $500k deposits vs $210k withdrawals (with buffer = ~$214k)
    // Net = $500k - $214k = $286k deposit
    netDeposit: {
        cycleId: "2025-11-deposit",
        leverageRatio: 3,
        estimatedSharePrice: 1.05,
        queuedDeposits: [
            { id: "dep_001", amountUSD: 300000 },
            { id: "dep_002", amountUSD: 200000 },
        ],
        queuedWithdrawals: [{ id: "wd_001", shares: 200000 }], // 200k * 1.05 = $210k
    },

    // Net Withdrawal: $100k deposits vs $315k withdrawals (with buffer = ~$321k)
    // Net = $100k - $321k = -$221k withdrawal
    netWithdrawal: {
        cycleId: "2025-11-withdrawal",
        leverageRatio: 3,
        estimatedSharePrice: 1.05,
        queuedDeposits: [{ id: "dep_003", amountUSD: 100000 }],
        queuedWithdrawals: [
            { id: "wd_002", shares: 200000 }, // 200k * 1.05 = $210k
            { id: "wd_003", shares: 100000 }, // 100k * 1.05 = $105k
        ], // Total: $315k
    },

    // Net Zero: $214.2k deposits vs $200k withdrawals (with buffer = ~$214.2k)
    // Net = $214.2k - $214.2k = $0
    netZero: {
        cycleId: "2025-11-zero",
        leverageRatio: 3,
        estimatedSharePrice: 1.05,
        queuedDeposits: [
            { id: "dep_004", amountUSD: 150000 },
            { id: "dep_005", amountUSD: 64200 },
        ], // Total: $214.2k
        queuedWithdrawals: [{ id: "wd_004", shares: 200000 }], // 200k * 1.05 * 1.02 = $214.2k
    },
};

export const scenarioDescriptions: Record<ScenarioType, string> = {
    netDeposit: "Net Deposit: $500k deposits, $210k withdrawals → +$286k net",
    netWithdrawal:
        "Net Withdrawal: $100k deposits, $315k withdrawals → -$221k net",
    netZero: "Net Zero: $214.2k deposits, $200k withdrawals → $0 net",
};
