import { executeNetDepositFlow } from "./flows/net-deposit";
import { executeNetWithdrawalFlow } from "./flows/net-withdrawal";
import { ApiClient } from "./services/api-client";
import { Calculator, FlowType } from "./services/calculator";
import { TransactionBroadcaster } from "./services/transaction-broadcaster";

class VaultBot {
    private apiClient: ApiClient;
    private calculator: Calculator;
    private broadcaster: TransactionBroadcaster;
    private processedCycles: Set<string> = new Set();

    constructor() {
        this.apiClient = new ApiClient();
        this.calculator = new Calculator();
        this.broadcaster = new TransactionBroadcaster();
    }

    async executePhase2(): Promise<void> {
        try {
            console.log('[BOT] Starting Phase 2 execution...');
            const vaultState = await this.apiClient.fetchVaultState();

            if (this.processedCycles.has(vaultState.cycleId)) {
                console.log(`[BOT] Cycle ${vaultState.cycleId} already processed, skipping`);
                return;
            }

            const calculation = this.calculator.calculate(vaultState);
            console.log(`[BOT] Calculated flow type: ${calculation.flowType}`);
            console.log(`[BOT] Net USD: $${calculation.netUSD.toFixed(2)}`);

            switch (calculation.flowType) {
                case FlowType.NET_DEPOSIT:
                    console.log('[BOT] Executing Net Deposit flow');
                    await executeNetDepositFlow(
                        vaultState,
                        calculation,
                        this.apiClient,
                        this.broadcaster,
                    );
                    break;

                case FlowType.NET_WITHDRAWAL:
                    console.log('[BOT] Executing Net Withdrawal flow');
                    await executeNetWithdrawalFlow(
                        vaultState,
                        calculation,
                        this.apiClient,
                        this.broadcaster,
                    );
                    break;

                case FlowType.NET_ZERO:
                    console.log('[BOT] Net Zero - minimal transactions required');
                    break;
            }

            this.processedCycles.add(vaultState.cycleId);
            console.log(`[BOT] Phase 2 completed successfully for cycle ${vaultState.cycleId}`);
        } catch (error) {
            console.error("[BOT] Error executing Phase 2:", error);
            throw error;
        }
    }
}

async function main() {
    const bot = new VaultBot();
    try {
        await bot.executePhase2();
        console.log('\n[BOT] All operations completed. Exiting...\n');
        process.exit(0); // Explicitly exit with success
    } catch (error) {
        console.error("[BOT] Bot execution failed:", error);
        process.exit(1);
    }
}

// Run the bot
if (import.meta.main) {
    main();
}
