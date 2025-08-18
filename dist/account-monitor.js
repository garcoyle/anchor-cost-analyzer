"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.monitorAnalysisAccounts = monitorAnalysisAccounts;
const web3_js_1 = require("@solana/web3.js");
const anchor_1 = require("@coral-xyz/anchor");
const anchor_client_1 = require("./anchor-client");
// IDL and Program ID from your CLI:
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
const anchorClient = new anchor_client_1.AnchorClient();
const connection = new web3_js_1.Connection((0, web3_js_1.clusterApiUrl)("devnet"), "confirmed");
//const provider = AnchorProvider.env();
const backendKeypair = web3_js_1.Keypair.generate();
const wallet = new anchor_1.Wallet(backendKeypair);
const provider = new anchor_1.AnchorProvider(connection, wallet, {});
const program = new anchor_1.Program(CAPSTONE_IDL, PROGRAM_ID, provider);
async function monitorAnalysisAccounts() {
    // Use the simpler approach - get all analysis accounts directly
    const analysisAccounts = await program.account.analysisData.all();
    console.log(`Found ${analysisAccounts.length} analysis accounts`);
    // Check each account
    for (const account of analysisAccounts) {
        try {
            // Check if analysis needs processing (status = false)
            if (!account.account.status) {
                console.log(`Found unprocessed analysis: ${account.publicKey.toBase58()}`);
                console.log("Analysis Data:", account.account);
                // Start your backend processing here
                await processAnalysis(account.publicKey, account.account);
            }
        }
        catch (error) {
            console.log(`Could not process analysis data for ${account.publicKey.toBase58()}`);
        }
    }
}
async function processAnalysis(accountPubkey, analysisData) {
    console.log(`Processing analysis for account: ${accountPubkey.toBase58()}`);
    try {
        // 1. Find the program file (keep your existing logic)
        const programName = analysisData.programName;
        const timestamp = analysisData.timestamp;
        const possiblePaths = [
            `./uploads/analysis_${timestamp}.so`,
            `./uploads/${programName}.so`,
            `./target/deploy/${programName}.so`,
            `./programs/${programName}/target/deploy/${programName}.so`
        ];
        const fs = require('fs');
        let filePath = null;
        for (const path of possiblePaths) {
            if (fs.existsSync(path)) {
                filePath = path;
                break;
            }
        }
        if (!filePath) {
            console.error(`No .so file found for ${programName}. Checked:`, possiblePaths);
            return;
        }
        console.log(`Found file: ${filePath}`);
        // 2. Use AnchorClient instead of manual cost calculation
        const success = await anchorClient.storeAnalysisResults(accountPubkey, analysisData, filePath);
        if (success) {
            console.log(`Full backend processing complete for ${programName}`);
        }
        else {
            console.error(`Backend processing failed for ${programName}`);
        }
    }
    catch (error) {
        console.error(`Failed to process analysis: ${error}`);
    }
}
// Subscribe to all program account changes
const subscriptionId = connection.onProgramAccountChange(program.programId, (keyedAccountInfo, context) => {
    console.log("Program account changed:", keyedAccountInfo.accountId.toBase58());
    // Only process if it's an analysis account that changed
    checkSpecificAccount(keyedAccountInfo.accountId);
}, {
    commitment: "confirmed",
    encoding: "base64"
});
async function checkSpecificAccount(accountId) {
    try {
        const analysisData = await program.account.analysisData.fetch(accountId);
        if (!analysisData.status) {
            console.log(`New unprocessed analysis detected: ${accountId.toBase58()}`);
            await processAnalysis(accountId, analysisData);
        }
    }
    catch (error) {
        // Not an analysis account, ignore
    }
}
