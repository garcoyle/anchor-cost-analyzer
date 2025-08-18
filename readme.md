# Anchor Cost Analyzer - Backend Service

24/7 monitoring service that automatically processes Solana program cost analysis requests.

## Purpose

- Monitors Solana blockchain for new analysis requests
- Calculates deployment and transaction costs using live network data
- Stores results back on-chain for CLI retrieval

## System Components

- **CLI**: [solana-cost-analyzer](https://github.com/garcoyle/solana-cost-analyzer) - Developer interface
- **Backend**: This repository - Automated processing service
- **Program**: [capstone](https://github.com/garcoyle/solana-cost-analyzer-capstone) - On-chain smart contracts

## Deployment

- **Status**: Running on Render
- **Network**: Solana Devnet
- **Program ID**: `31QevmMYhUm7KiF5VfRoxpEoKY4FsnUCHCyYmEKvg47E`

## How It Works

1. Detects new analysis requests from CLI users
2. Analyzes .so files and fetches live network rates
3. Calculates costs and stores results on-chain
4. Runs continuously to serve all users

## Local Development

```bash
yarn install
yarn build
yarn start
```

## Tech Stack

- Node.js/TypeScript
- Solana Web3.js
- Anchor Framework
- Render (deployment)
