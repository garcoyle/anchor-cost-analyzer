"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const account_monitor_1 = require("./account-monitor");
async function startBackendService() {
    console.log('Starting Solana Cost Analyzer Backend Service...');
    try {
        await (0, account_monitor_1.monitorAnalysisAccounts)();
        console.log('Backend service running');
        // Keep the service running
        setInterval(() => {
            console.log(`Service healthy at ${new Date().toISOString()}`);
        }, 60000 * 5); // Log every 5 minutes
    }
    catch (error) {
        console.error('Failed to start:', error);
        process.exit(1);
    }
}
startBackendService().catch(console.error);
