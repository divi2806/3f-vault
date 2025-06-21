# 3F Vault Manager Bot

## Setup & Run

### Quick Start

```bash
# Install dependencies
make setup

# Build shared types (to ONLY build, without running bun install, not required for to test the demo)
make build

# Start services (in separate terminals)
make dev-vault-api    # Terminal 1
make dev-loan-api     # Terminal 2
make run-bot          # Terminal 3
```

### Testing Different Scenarios

**Prerequisites:** Make sure both APIs are running first:

```bash
make dev-vault-api  # Terminal 1
make dev-loan-api   # Terminal 2
```

The bot handles three flow types. Use these make targets for clean scenario testing:

#### 1. Net Deposit Scenario

```bash
# Configure Net Deposit scenario with appropriate market conditions
make scenario-netdeposit

# Run the bot
make run-bot

# Result: Bot requests $571k loan to achieve 3x leverage on $286k net deposits
```

#### 2. Net Withdrawal Scenario

```bash
# Configure Net Withdrawal scenario with tailored conditions
make scenario-netwithdrawal

# Run the bot
make run-bot

# Result: Bot polls 3-4 times, then requests $147k loan to repay debt
```

#### 3. Net Zero Scenario

```bash
# Configure Net Zero scenario
make scenario-netzero

# Run the bot
make run-bot

# Result: Minimal transactions as deposits ≈ withdrawals
```

### Testing Market Conditions

Test different market conditions and yield validation:

```bash
# Test tight market (demonstrates yield validation - will timeout)
make scenario-tight-market
make run-bot  # Will timeout after 120 polling attempts

# Reset to working conditions
make scenario-netdeposit
make run-bot  # Will succeed

# Reset all scenarios to defaults
make reset-scenarios
```

**Available Scenarios:**

- `scenario-netdeposit`: Sets vault to netDeposit + normal market conditions
- `scenario-netwithdrawal`: Sets vault to netWithdrawal + withdrawal market conditions
- `scenario-netzero`: Sets vault to netZero + loose market conditions
- `scenario-tight-market`: Demonstrates insufficient liquidity (for testing)
- `reset-scenarios`: Resets everything to defaults

### Configuration

Copy `.env.example` to `.env` in each service directory if you need custom settings. Defaults work fine for testing.

## Architecture

- **vault-bot**: Main bot that orchestrates Phase 2 operations
- **mock-vault-api**: Simulates vault state with queued deposits/withdrawals
- **mock-loan-api**: Simulates loan book with dynamic liquidity/yield
- **shared**: TypeScript types shared across services

The bot is designed as a **one-time execution script** triggered manually for each cycle:

1. Fetches vault state and calculates net position
2. Determines flow type (deposit/withdrawal/zero)
3. Polls loan book until liquidity AND yield requirements met
4. Broadcasts transactions as formatted JSON to console
5. Exits with status code 0 on success

For production, this could be triggered by a cron job, webhook, or operator command at month-end.

## Technical Discussion

### Focus Areas

### Advance Focus Areas

## Linting / Formatting

```bash
# Type checking
make typecheck

# Format code
make format
```
