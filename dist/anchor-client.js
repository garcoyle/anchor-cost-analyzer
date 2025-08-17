"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.AnchorClient = void 0;
const web3_js_1 = require("@solana/web3.js");
const anchor_1 = require("@coral-xyz/anchor");
const anchor = __importStar(require("@coral-xyz/anchor"));
const cost_calculator_1 = require("./cost-calculator");
const binary_analyzer_1 = require("./binary-analyzer");
const PROGRAM_ID = new web3_js_1.PublicKey("31QevmMYhUm7KiF5VfRoxpEoKY4FsnUCHCyYmEKvg47E");
// CAPSTONE_IDL 
const CAPSTONE_IDL = {
    "address": "31QevmMYhUm7KiF5VfRoxpEoKY4FsnUCHCyYmEKvg47E",
    "metadata": {
        "name": "capstone",
        "version": "0.1.0",
        "spec": "0.1.0",
        "description": "Created with Anchor"
    },
    "instructions": [
        {
            "name": "analysis_setup",
            "discriminator": [143, 129, 29, 50, 126, 179, 215, 247],
            "accounts": [
                { "name": "user", "writable": true, "signer": true },
                { "name": "user_account", "writable": true, "pda": { "seeds": [{ "kind": "const", "value": [117, 115, 101, 114, 95, 97, 99, 99, 111, 117, 110, 116] }, { "kind": "account", "path": "user" }] } },
                { "name": "analysis_account", "writable": true, "pda": { "seeds": [{ "kind": "const", "value": [97, 110, 97, 108, 121, 115, 105, 115] }, { "kind": "arg", "path": "timestamp" }, { "kind": "account", "path": "user_account" }] } },
                { "name": "system_program", "address": "11111111111111111111111111111111" }
            ],
            "args": [
                { "name": "timestamp", "type": "i64" },
                { "name": "program_name", "type": "string" }
            ]
        },
        {
            "name": "get_analysis",
            "discriminator": [202, 82, 157, 17, 61, 66, 106, 19],
            "accounts": [
                { "name": "user", "writable": true, "signer": true },
                { "name": "user_account", "pda": { "seeds": [{ "kind": "const", "value": [117, 115, 101, 114, 95, 97, 99, 99, 111, 117, 110, 116] }, { "kind": "account", "path": "user" }] } },
                { "name": "analysis_account", "pda": { "seeds": [{ "kind": "const", "value": [97, 110, 97, 108, 121, 115, 105, 115] }, { "kind": "arg", "path": "timestamp" }, { "kind": "account", "path": "user_account" }] } },
                { "name": "system_program", "address": "11111111111111111111111111111111" }
            ],
            "args": [
                { "name": "timestamp", "type": "i64" }
            ]
        },
        {
            "name": "request_analysis",
            "discriminator": [192, 189, 252, 93, 110, 185, 127, 18],
            "accounts": [
                { "name": "user", "writable": true, "signer": true },
                { "name": "user_account", "writable": true, "pda": { "seeds": [{ "kind": "const", "value": [117, 115, 101, 114, 95, 97, 99, 99, 111, 117, 110, 116] }, { "kind": "account", "path": "user" }] } },
                { "name": "system_program", "address": "11111111111111111111111111111111" }
            ],
            "args": []
        },
        {
            "name": "store_results",
            "discriminator": [242, 193, 238, 102, 4, 169, 159, 5],
            "accounts": [
                { "name": "user", "writable": true, "signer": true },
                { "name": "user_account", "writable": true, "pda": { "seeds": [{ "kind": "const", "value": [117, 115, 101, 114, 95, 97, 99, 99, 111, 117, 110, 116] }, { "kind": "account", "path": "user" }] } },
                { "name": "analysis_account", "writable": true, "pda": { "seeds": [{ "kind": "const", "value": [97, 110, 97, 108, 121, 115, 105, 115] }, { "kind": "arg", "path": "timestamp" }, { "kind": "account", "path": "user_account" }] } },
                { "name": "system_program", "address": "11111111111111111111111111111111" }
            ],
            "args": [
                { "name": "timestamp", "type": "i64" },
                { "name": "deployment_cost", "type": "u64" },
                { "name": "transaction_cost", "type": "u64" },
                { "name": "daily_projection", "type": "u64" }
            ]
        }
    ],
    "accounts": [
        { "name": "AnalysisData", "discriminator": [216, 190, 255, 110, 70, 203, 57, 17] },
        { "name": "UserAccount", "discriminator": [211, 33, 136, 16, 186, 110, 242, 127] }
    ],
    "types": [
        {
            "name": "AnalysisData",
            "type": {
                "kind": "struct",
                "fields": [
                    { "name": "program_name", "type": "string" },
                    { "name": "deployment_cost", "type": "u64" },
                    { "name": "transaction_cost", "type": "u64" },
                    { "name": "daily_projection", "type": "u64" },
                    { "name": "status", "type": "bool" },
                    { "name": "timestamp", "type": "i64" },
                    { "name": "bump", "type": "u8" }
                ]
            }
        },
        {
            "name": "UserAccount",
            "type": {
                "kind": "struct",
                "fields": [
                    { "name": "user", "type": "pubkey" },
                    { "name": "bump", "type": "u8" }
                ]
            }
        }
    ]
};
class AnchorClient {
    constructor() {
        this.provider = anchor_1.AnchorProvider.env();
        this.program = anchor.workspace.Capstone;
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
