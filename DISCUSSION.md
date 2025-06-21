# Production Design Discussion

## Focus Areas

### 1. Resiliency: What happens if your bot crashes during its polling loop? How would you design the system to recover gracefully upon restart?

Right now if the bot crashes, we lose everything since it's all in-memory. In production, I'd use PostgreSQL for state storage with tables for cycle executions, state transitions, and an immutable transaction log.

I'd build a dedicated `ResyncService` that handles startup recovery. On restart, it would find any cycles in non-terminal states, check the on-chain status of any pending transactions, and resume from the last valid checkpoint. Polling attempts would reset - no point continuing a stale polling loop after a crash.

The key is using Write-Ahead Logging where we write our intent to the transaction log before actually broadcasting. If we crash, we can replay from the log.

### 2. Idempotency: How do you prevent duplicate actions if the bot is triggered multiple times for the same cycle?

I'd use Redis for distributed locking with a TTL to prevent deadlocks if a bot instance crashes while holding a lock. For state updates, I'd use optimistic locking with version numbers - every state change increments the version, and if two instances try to update simultaneously, one fails with a version conflict error.

Transaction IDs would be deterministic based on cycle ID, transaction type, and a hash of the parameters. This ensures duplicate broadcasts get ignored downstream.

### 3. State Management: This process is now a state machine. How would you store and manage this state for each monthly cycle?

I'd model it as explicit states: IDLE → CALCULATING → POLLING_LOAN → BROADCASTING → COMPLETED/FAILED. Each state transition gets logged with timestamps in a state_transitions table. This makes it easy to see exactly where things are stuck and provides a clear audit trail.

The state machine would enforce valid transitions - for example, you can't go from POLLING_LOAN directly to COMPLETED without going through BROADCASTING first (except for failures).

### 4. Configuration: How would you manage variables like leverage ratio or buffer percentage in production?

I'd use a config service backed by PostgreSQL with versioning and audit trails. The bot would cache config locally but check for updates every few minutes. For sensitive changes like leverage ratio, I'd require manual approval and only apply changes at cycle boundaries.

Environment variables work for infrastructure (DB URLs, API endpoints) but business logic should be in the database where it can be audited and rolled back easily.

For parameter optimization, I'd set up dedicated risk assessment roles (that would be us intially haha) (or partner with a risk boutique firm) that monitors position health scores, protocol bad debt, collateral liquidation risk, and market correlation matrices. They'd provide quarterly recommendations for leverage ratios and buffer percentages based on market conditions.

### 5. Observability: How would you design the system so a frontend dashboard could display the current status?

I'd use TimescaleDB for time-series metrics and Redis for real-time state caching. The dashboard would show current cycle status (step 3 of 5, ETA, progress %), historical completion times, and health checks for all dependencies.

For real-time updates, I'd use Server-Sent Events since we don't need bidirectional communication. Circuit breakers would handle degraded API states gracefully - if the loan API is down, the dashboard shows "degraded" status rather than crashing.

## Advanced Topics

### 1. Dynamic Configuration: How would you approach changing vault parameters on the fly without a full redeployment?

I'd build an admin API that requires a reason for each change and only applies updates at cycle boundaries. All changes require approval for sensitive parameters like leverage ratio. Old config versions are kept for auditing.

For really critical changes, I'd use feature flags where new logic can be deployed but gated off until we're ready to enable it.

### 2. Automated Transaction Validation: How could we build a "dry-run" or validation step?

I'd add a validation layer that checks mathematical invariants (bridge loan + net deposits = total investment), ensures no negative amounts, and verifies consistent cycle IDs across all transactions.

For on-chain validation, I'd check that the vault share price hasn't moved significantly since our calculation and that our internal records match the actual Morpho position. I'd also use transaction simulation (viem.simulateContract or Tenderly) to verify each transaction would succeed before broadcasting - this catches issues like insufficient gas, slippage, or contract state changes.

Plus a dry-run mode where we calculate everything but don't broadcast, then run all validations against the proposed transaction sequence.

### 3. Human-in-the-Loop Approval: How would you integrate a manual approval step for high-value or high-risk transactions?

For high-value cycles (>$1M), I'd pause before broadcasting and request approval. The bot would go into AWAITING_APPROVAL state and send Slack/email notifications with a summary, risk metrics, and transaction preview.

The approval system would have one-click approve/reject buttons and auto-reject after a timeout (maybe 4 hours). If approved, the bot continues. If rejected or timeout, the cycle goes to FAILED state.

## Production Infrastructure & Resilience

### Error Handling & Retry Logic

Right now the bot has basic try-catch and exits on errors. In production, I'd implement exponential backoff with jitter for all external calls - start with 1 second, double each retry, add random jitter to avoid thundering herd.

Failed cycles would go to a Dead Letter Queue for manual investigation rather than just crashing.

### Asynchronous Processing & Scalability

The current bot is single-threaded and blocking. For production, I'd use message queues for non-blocking transaction broadcasting - the bot publishes transactions to a queue, and worker processes handle the actual submission.

For API calls, I'd use connection pooling and rate limiting to avoid overwhelming external services. For high availability, I'd run multiple bot instances in active/standby mode using leader election.

## Chain & Infrastructure Considerations

### Transaction Finality & Reorgs

Since we're dealing with financial transactions, I'd wait for transaction finality before marking steps complete. For Ethereum mainnet, that's ~12 confirmations or ~3 minutes.

I'd use a service like QuickNode or Alchemy that handles reorgs automatically, but also run our own light indexer for critical transactions. If we detect a reorg that affects our transactions, the bot pauses and requires manual intervention. We'd also need to set the time series database accordingly, and use state-diffs or checkpoints in the DB to rewrite history from the point of chain reorg.

### Nonce Management

For production, I'd run a transaction manager service that coordinates nonces across multiple bot instances. If transactions fail, it would send cancel transactions to resync local nonce state with the chain.

### Monitoring & Alerting

I'd set up alerts for:

- Bot stuck in any state for >30 minutes
- Polling attempts >50 (might indicate market issues)
- Transaction failures
- Config changes
- Unusual calculation results (e.g., bridge loan >$5M (or a more realistic value))

The monitoring system would track both technical metrics (response times, error rates) and business metrics (cycle completion times, transaction sizes, success rates by scenario).
