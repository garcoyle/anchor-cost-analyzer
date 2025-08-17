"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.calculateDeploymentCost = calculateDeploymentCost;
exports.calculateTransactionCost = calculateTransactionCost;
exports.calculateDailyProjections = calculateDailyProjections;
exports.calculateAllCosts = calculateAllCosts;
const binary_analyzer_1 = require("./binary-analyzer");
const solana_client_1 = require("./solana-client");
async function calculateDeploymentCost(filePath) {
    const analysis = (0, binary_analyzer_1.analyzeBinary)(filePath);
    const client = new solana_client_1.SolanaClient();
    const rentPerByte = await client.getRentPerByte(); // Real rate instead of hardcoded
    return analysis.fileSize * rentPerByte;
}
async function calculateTransactionCost(filePath) {
    const analysis = (0, binary_analyzer_1.analyzeBinary)(filePath);
    const client = new solana_client_1.SolanaClient();
    const cuPrice = await client.getCurrentCUPrice(); // Real rate instead of hardcoded
    // Estimate CU usage from program
    const estimatedCUUsage = Math.min(Math.max(analysis.fileSize / 50, 5000), 200000);
    return estimatedCUUsage * cuPrice;
}
function calculateDailyProjections(transactionCost, dailyTxCount = 100) {
    return transactionCost * dailyTxCount;
}
// Add this function to your cost-calculator.ts
async function calculateAllCosts(filePath) {
    const deploymentCost = await calculateDeploymentCost(filePath);
    const transactionCost = await calculateTransactionCost(filePath);
    const dailyProjection = calculateDailyProjections(transactionCost);
    return {
        deploymentCost,
        transactionCost,
        dailyProjection
    };
}
