# Deployment Plan

## High-Level Architecture

A simple and monitorable deployment using containers on AWS EC2. The bot runs on a schedule (monthly cycles) so we don't need complex orchestration - just reliable infrastructure with proper monitoring and secrets management.
Maybe we should also setup in a way that, the compute we pay for is pay as we use, since the bot won't really be using all the compute throughout the month. But we'll still need to have some monitoring services set up, especially for health factor checks, and liquidation risks.

## Infrastructure Stack

**Compute**: Single EC2 instance (t3.medium) running Docker Compose
**Database**: Amazon RDS / PostgreSQL (with automated backups)
**Caching**: Amazon ElastiCache / Redis (single node for simplicity)
**Secrets**: AWS Secrets Manager for private keys and API credentials (We're using our own keys so we might not need a KMS explicitly, since we're not storing user keys, but still, a safe practice, if it's not too much overhead in terms of latency or compute costs)
**Monitoring**: CloudWatch + custom metrics (set up a grafana dashboard perhaps, or our own)
**Networking**: VPC with private subnets, security groups

## Container Setup

```yaml
# docker-compose.yml
version: "3.8"
services:
  vault-bot:
    build: ./apps/vault-bot
    environment:
      - DATABASE_URL=${DATABASE_URL}
      - REDIS_URL=${REDIS_URL}
      - VAULT_API_URL=http://vault-api:3001
      - LOAN_API_URL=http://loan-api:3002
    volumes:
      - ./logs:/app/logs
    depends_on:
      - vault-api
      - loan-api
    restart: unless-stopped

  vault-api:
    build: ./apps/mock-vault-api
    ports:
      - "3001:3001"
    restart: unless-stopped

  loan-api:
    build: ./apps/mock-loan-api
    ports:
      - "3002:3002"
    restart: unless-stopped

  monitoring:
    build: ./monitoring
    ports:
      - "3000:3000"
    environment:
      - DATABASE_URL=${DATABASE_URL}
      - REDIS_URL=${REDIS_URL}
    restart: unless-stopped
```

## Security & Secrets Management

**Private Key Storage**: AWS Secrets Manager with automatic rotation
**Environment Variables**: Stored in AWS Systems Manager Parameter Store
**Network Security**: VPC with restrictive security groups (only necessary ports open)
**Access Control**: IAM roles with minimal required permissions

```bash
# Bot retrieves secrets at runtime (will need to research more into this tbh)
aws secretsmanager get-secret-value --secret-id vault-bot/private-key
aws ssm get-parameter --name /vault-bot/config/leverage-ratio
```

No secrets in containers or code, everything fetched from AWS services.

## Deployment Process

1. **CI/CD Pipeline** (GitHub Actions):

   - Build and test containers
   - Push images to Amazon ECR
   - Deploy to staging environment
   - Run integration tests
   - Deploy to production with manual approval

2. **Production Deployment**:

   - SSH to EC2 instance
   - Pull latest images from ECR
   - Update docker-compose.yml with new image tags
   - Rolling restart services
   - Verify health checks

3. **Database Migrations**:
   - Run migration container before app restart
   - Automatic rollback on failure

## Monitoring & Alerting

**CloudWatch Metrics**:

- Bot execution status and completion times
- Database connection health
- API response times and error rates
- Memory and CPU usage

**Custom Alerts**:

- Bot stuck in any state >30 minutes
- Failed database connections
- Unusual transaction amounts
- High error rates from external APIs

**Log Aggregation**: CloudWatch Logs with structured JSON logging

## Backup & Disaster Recovery

**Database**: Automated RDS snapshots (daily, 7-day retention)
**Application State**: Regular exports to S3
**Secrets**: AWS Secrets Manager handles replication across AZs
**Recovery Time**: <30 minutes to restore from backup
