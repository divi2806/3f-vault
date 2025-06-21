# 3F Vault Manager Bot

.PHONY: help
help: ## Show this help message
	@echo "3F Vault Manager Bot Commands"
	@echo ""
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | sort | awk 'BEGIN {FS = ":.*?## "}; {printf "\033[36m%-30s\033[0m %s\n", $$1, $$2}'

.PHONY: install
install: ## Install all dependencies
	@bun install

.PHONY: setup
setup: install ## Initial project setup
	@cd packages/shared && bun run build

.PHONY: dev-vault-api
dev-vault-api: ## Start Mock Vault API
	@cd apps/mock-vault-api && bun run dev

.PHONY: dev-loan-api
dev-loan-api: ## Start Mock Loan Book API
	@cd apps/mock-loan-api && bun run dev

.PHONY: dev-bot
dev-bot: ## Start Vault Bot in dev mode
	@cd apps/vault-bot && bun run dev

.PHONY: run-bot
run-bot: ## Run the bot once
	@cd apps/vault-bot && bun run start

.PHONY: build
build: ## Build all packages
	@cd packages/shared && bun run build

.PHONY: typecheck
typecheck: ## Run TypeScript type checking
	@cd packages/shared && bun run typecheck
	@cd apps/mock-vault-api && bun run typecheck
	@cd apps/mock-loan-api && bun run typecheck
	@cd apps/vault-bot && bun run typecheck

.PHONY: test
test: ## Run all tests
	@cd apps/vault-bot && bun test

.PHONY: check
check: ## Run code quality checks
	@biome check ./

.PHONY: format
format: ## Format all code
	@biome check ./ --write

.PHONY: quick-start
quick-start: setup ## Quick start for development
	@echo "Setup complete"
	@echo "Run in separate terminals:"
	@echo "  make dev-vault-api"
	@echo "  make dev-loan-api"
	@echo "  make run-bot"

.PHONY: clean
clean: ## Remove build artifacts
	@rm -rf packages/*/dist apps/*/dist

# Scenario Configuration
.PHONY: scenario-netdeposit
scenario-netdeposit: ## Configure Net Deposit scenario
	@echo "Setting up Net Deposit scenario..."
	@curl -s -X POST http://localhost:3001/scenario/netDeposit > /dev/null 2>&1 && echo "✓ Vault set to Net Deposit scenario" || echo "✗ Failed to set vault scenario (is vault API running?)"
	@curl -s -X POST http://localhost:3002/condition/normal > /dev/null 2>&1 && echo "✓ Loan API set to normal conditions" || echo "✗ Failed to set loan conditions (is loan API running?)"
	@curl -s -X POST http://localhost:3002/reset > /dev/null 2>&1 && echo "✓ Loan API call count reset" || echo "✗ Failed to reset loan API"
	@echo "Ready to run: make run-bot"

.PHONY: scenario-netwithdrawal
scenario-netwithdrawal: ## Configure Net Withdrawal scenario
	@echo "Setting up Net Withdrawal scenario..."
	@curl -s -X POST http://localhost:3001/scenario/netWithdrawal > /dev/null 2>&1 && echo "✓ Vault set to Net Withdrawal scenario" || echo "✗ Failed to set vault scenario (is vault API running?)"
	@curl -s -X POST http://localhost:3002/condition/withdrawal > /dev/null 2>&1 && echo "✓ Loan API set to withdrawal conditions" || echo "✗ Failed to set loan conditions (is loan API running?)"
	@curl -s -X POST http://localhost:3002/reset > /dev/null 2>&1 && echo "✓ Loan API call count reset" || echo "✗ Failed to reset loan API"
	@echo "Ready to run: make run-bot"

.PHONY: scenario-netzero
scenario-netzero: ## Configure Net Zero scenario
	@echo "Setting up Net Zero scenario..."
	@curl -s -X POST http://localhost:3001/scenario/netZero > /dev/null 2>&1 && echo "✓ Vault set to Net Zero scenario" || echo "✗ Failed to set vault scenario (is vault API running?)"
	@curl -s -X POST http://localhost:3002/condition/loose > /dev/null 2>&1 && echo "✓ Loan API set to loose conditions" || echo "✗ Failed to set loan conditions (is loan API running?)"
	@curl -s -X POST http://localhost:3002/reset > /dev/null 2>&1 && echo "✓ Loan API call count reset" || echo "✗ Failed to reset loan API"
	@echo "Ready to run: make run-bot"

.PHONY: scenario-tight-market
scenario-tight-market: ## Configure tight market conditions (slow convergence)
	@echo "Setting up tight market conditions..."
	@curl -s -X POST http://localhost:3001/scenario/netDeposit > /dev/null 2>&1 && echo "✓ Vault set to Net Deposit scenario" || echo "✗ Failed to set vault scenario (is vault API running?)"
	@curl -s -X POST http://localhost:3002/condition/tight > /dev/null 2>&1 && echo "✓ Loan API set to TIGHT conditions (will fail for netDeposit)" || echo "✗ Failed to set loan conditions (is loan API running?)"
	@curl -s -X POST http://localhost:3002/reset > /dev/null 2>&1 && echo "✓ Loan API call count reset" || echo "✗ Failed to reset loan API"
	@echo "⚠️  WARNING: Tight conditions have insufficient liquidity for Net Deposit scenario"
	@echo "Bot will timeout after 120 polling attempts. Use for testing yield validation."

.PHONY: reset-scenarios
reset-scenarios: ## Reset all scenarios to defaults
	@echo "Resetting to default scenarios..."
	@curl -s -X POST http://localhost:3001/scenario/netDeposit > /dev/null 2>&1 && echo "✓ Vault reset to Net Deposit scenario" || echo "✗ Failed to set vault scenario (is vault API running?)"
	@curl -s -X POST http://localhost:3002/condition/normal > /dev/null 2>&1 && echo "✓ Loan API reset to normal conditions" || echo "✗ Failed to set loan conditions (is loan API running?)"
	@curl -s -X POST http://localhost:3002/reset > /dev/null 2>&1 && echo "✓ Loan API call count reset" || echo "✗ Failed to reset loan API"

.PHONY: reset
reset: ## Complete reset
	@rm -rf node_modules apps/*/node_modules packages/*/node_modules