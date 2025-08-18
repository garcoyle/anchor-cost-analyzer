"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AnchorClient = void 0;
const web3_js_1 = require("@solana/web3.js");
const anchor_1 = require("@coral-xyz/anchor");
const cost_calculator_1 = require("./cost-calculator");
const binary_analyzer_1 = require("./binary-analyzer");
const PROGRAM_ID = new web3_js_1.PublicKey("31QevmMYhUm7KiF5VfRoxpEoKY4FsnUCHCyYmEKvg47E");
// CAPSTONE_IDL 
const CAPSTONE_IDL = {
    "version": "0.1.0",
    "name": "capstone",
    "instructions": [],
    "accounts": [
        {
            "name": "analysisData",
            "type": {
                "kind": "struct",
                "fields": [
                    { "name": "programName", "type": "string" },
                    { "name": "deploymentCost", "type": "u64" },
                    { "name": "transactionCost", "type": "u64" },
                    { "name": "dailyProjection", "type": "u64" },
                    { "name": "status", "type": "bool" },
                    { "name": "timestamp", "type": "i64" },
                    { "name": "bump", "type": "u8" }
                ]
            }
        }
    ]
};
class AnchorClient {
    constructor(cluster = 'devnet') {
        //this.provider = AnchorProvider.env();
        this.connection = new web3_js_1.Connection((0, web3_js_1.clusterApiUrl)(cluster), 'confirmed');
        const backendKeypair = web3_js_1.Keypair.generate();
        const wallet = new anchor_1.Wallet(backendKeypair);
        this.provider = new anchor_1.AnchorProvider(this.connection, wallet, {});
        this.program = new anchor_1.Program(CAPSTONE_IDL, PROGRAM_ID, this.provider);
    }
    async storeAnalysisResults(accountPubkey, analysisData, filePath) {
        try {
            console.log(`Calculating costs for: ${filePath}`);
            // 1. Use your integrated backend pipeline
            const binaryAnalysis = (0, binary_analyzer_1.analyzeBinary)(filePath);
            const costs = await (0, cost_calculator_1.calculateAllCosts)(filePath);
            // 2. Validate the calculated costs
            if (!this.validateCosts(costs, binaryAnalysis)) {
                console.error("Cost validation failed");
                return false;
            }
            console.log(`✓ Validated costs - Deployment: ${costs.deploymentCost}, Transaction: ${costs.transactionCost}`);
            // 3. Derive user account PDA
            const userAccount = web3_js_1.PublicKey.findProgramAddressSync([Buffer.from("user_account"), analysisData.user.toBuffer()], this.program.programId)[0];
            // 4. Store results on-chain with retry logic
            await this.storeWithRetry(analysisData.timestamp, costs.deploymentCost, costs.transactionCost, costs.dailyProjection, analysisData.user, userAccount, accountPubkey);
            console.log(`Results stored successfully for ${binaryAnalysis.programName}`);
            return true;
        }
        catch (error) {
            console.error(`Failed to store analysis results: ${error}`);
            return false;
        }
    }
    validateCosts(costs, binaryAnalysis) {
        // Validate deployment cost (should be reasonable for file size)
        const maxDeploymentCost = binaryAnalysis.fileSize * 10000000; // 10M lamports per byte max
        if (costs.deploymentCost <= 0 || costs.deploymentCost > maxDeploymentCost) {
            console.error(`Invalid deployment cost: ${costs.deploymentCost}`);
            return false;
        }
        // Validate transaction cost (reasonable CU range)
        const minTransactionCost = 5000; // 5K lamports minimum 
        const maxTransactionCost = 1000000000; // 1 SOL maximum
        if (costs.transactionCost < minTransactionCost || costs.transactionCost > maxTransactionCost) {
            console.error(`Invalid transaction cost: ${costs.transactionCost}`);
            return false;
        }
        // Validate daily projection
        if (costs.dailyProjection <= 0 || costs.dailyProjection < costs.transactionCost) {
            console.error(`Invalid daily projection: ${costs.dailyProjection}`);
            return false;
        }
        return true;
    }
    async storeWithRetry(timestamp, deploymentCost, transactionCost, dailyProjection, user, userAccount, analysisAccount, maxRetries = 3) {
        for (let attempt = 1; attempt <= maxRetries; attempt++) {
            try {
                await this.program.methods
                    .storeResults(timestamp, new anchor_1.BN(deploymentCost), new anchor_1.BN(transactionCost), new anchor_1.BN(dailyProjection))
                    .accounts({
                    user: user,
                    userAccount: userAccount,
                    analysisAccount: analysisAccount,
                })
                    .rpc();
                return; // Success!
            }
            catch (error) {
                console.error(`Attempt ${attempt} failed: ${error}`);
                if (attempt === maxRetries) {
                    throw error;
                }
                // Wait before retry
                await new Promise(resolve => setTimeout(resolve, 1000 * attempt));
            }
        }
    }
}
exports.AnchorClient = AnchorClient;
