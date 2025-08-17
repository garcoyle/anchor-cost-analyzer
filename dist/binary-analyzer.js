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
exports.analyzeBinary = analyzeBinary;
exports.getBinarySize = getBinarySize;
exports.validateSolanaProgram = validateSolanaProgram;
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
function analyzeBinary(filePath) {
    try {
        // Check if file exists
        if (!fs.existsSync(filePath)) {
            throw new Error(`File not found: ${filePath}`);
        }
        // Get file stats
        const stats = fs.statSync(filePath);
        const fileSize = stats.size;
        // Read the file
        const fileBuffer = fs.readFileSync(filePath);
        // Basic validation - check if it's an ELF file (Solana programs are ELF format)
        const isValidSolanaProgram = fileBuffer.length > 0 &&
            fileBuffer[0] === 0x7f &&
            fileBuffer[1] === 0x45 &&
            fileBuffer[2] === 0x4c &&
            fileBuffer[3] === 0x46; // ELF magic bytes
        // Extract program name from file path
        const programName = path.basename(filePath, '.so');
        return {
            programName,
            filePath,
            fileSize,
            isValidSolanaProgram,
            instructionCount: 0, // TODO: Parse actual instruction count
            metadata: null // TODO: Extract more metadata
        };
    }
    catch (error) {
        throw new Error(`Failed to analyze binary: ${error.message}`);
    }
}
// Additional utility functions we'll need later
function getBinarySize(filePath) {
    const stats = fs.statSync(filePath);
    return stats.size;
}
function validateSolanaProgram(filePath) {
    const fileBuffer = fs.readFileSync(filePath);
    return fileBuffer.length > 0 &&
        fileBuffer[0] === 0x7f &&
        fileBuffer[1] === 0x45 &&
        fileBuffer[2] === 0x4c &&
        fileBuffer[3] === 0x46;
}
