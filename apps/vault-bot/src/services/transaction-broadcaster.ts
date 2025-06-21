import type { Transaction } from "@3f-vault/shared";

export class TransactionBroadcaster {
    private broadcastedTransactions: Transaction[] = [];

    broadcast(transaction: Transaction): void {
        const txWithTimestamp = {
            ...transaction,
            timestamp: transaction.timestamp || Date.now(),
        };

        console.log('\n[TX] Broadcasting transaction:');
        console.log(JSON.stringify(txWithTimestamp, null, 2));
        this.broadcastedTransactions.push(txWithTimestamp);
    }

    getTransactionHistory(): Transaction[] {
        return this.broadcastedTransactions;
    }

    clearHistory(): void {
        this.broadcastedTransactions = [];
    }
}
