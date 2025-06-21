export interface MarketCondition {
    name: string;
    description: string;
    initialYield: number;
    finalYield: number;
    initialLiquidity: number;
    finalLiquidity: number;
    convergenceTime: number; // calls until convergence
}

export type ConditionType = "normal" | "tight" | "loose" | "withdrawal";

export const marketConditions: Record<ConditionType, MarketCondition> = {
    normal: {
        name: "Normal Market",
        description:
            "Yield starts above max rate, decreases to acceptable level",
        initialYield: 0.15, // 15% (above maxRate of 14%)
        finalYield: 0.13, // 13% (below maxRate)
        initialLiquidity: 50000,
        finalLiquidity: 600000,
        convergenceTime: 5,
    },
    tight: {
        name: "Tight Market",
        description: "Low liquidity, yield stays high longer",
        initialYield: 0.16, // 16%
        finalYield: 0.139, // 13.9% (just below maxRate)
        initialLiquidity: 20000,
        finalLiquidity: 180000,
        convergenceTime: 8,
    },
    loose: {
        name: "Loose Market",
        description: "High liquidity, yield drops quickly",
        initialYield: 0.145, // 14.5%
        finalYield: 0.12, // 12%
        initialLiquidity: 100000,
        finalLiquidity: 600000,
        convergenceTime: 3,
    },
    withdrawal: {
        name: "Withdrawal Market",
        description: "Tailored for net withdrawal scenario - requires multiple polls",
        initialYield: 0.155, // 15.5% (above maxRate of 14%)
        finalYield: 0.135, // 13.5% (below maxRate)
        initialLiquidity: 50000, // Below required $147k
        finalLiquidity: 200000, // Above required $147k
        convergenceTime: 4, // 4 calls to demonstrate polling
    },
};

export const conditionDescriptions: Record<ConditionType, string> = {
    normal: marketConditions.normal.description,
    tight: marketConditions.tight.description,
    loose: marketConditions.loose.description,
    withdrawal: marketConditions.withdrawal.description,
};
