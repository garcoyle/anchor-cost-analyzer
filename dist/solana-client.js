"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SolanaClient = void 0;
const web3_js_1 = require("@solana/web3.js");
class SolanaClient {
    constructor(cluster = 'devnet') {
        this.connection = new web3_js_1.Connection((0, web3_js_1.clusterApiUrl)(cluster), 'confirmed');
    }
    async getRentPerByte() {
        const rentFor1Byte = await this.connection.getMinimumBalanceForRentExemption(1);
        return rentFor1Byte;
    }
    async getCurrentCUPrice() {
        try {
            // Get recent prioritization fees from the network
            const recentFees = await this.connection.getRecentPrioritizationFees();
            if (recentFees.length > 0) {
                // Calculate average from recent fees
                const totalFees = recentFees.reduce((sum, fee) => sum + fee.prioritizationFee, 0);
                const averageFee = totalFees / recentFees.length;
                return Math.max(averageFee, 1); // Ensure minimum of 1 lamport per CU
            }
            // Fallback if no recent fees available
            return 1; // Base rate when no priority fees
        }
        catch (error) {
            console.error('Failed to fetch CU pricing:', error);
            return 1; // Fallback base rate
        }
    }
    async getNetworkRates() {
        const rentPerByte = await this.getRentPerByte();
        const cuPrice = await this.getCurrentCUPrice();
        return {
            rentPerByte,
            lamportsPerCU: cuPrice
        };
    }
}
exports.SolanaClient = SolanaClient;
