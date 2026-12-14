"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.NewSyncLogsModel = void 0;
const moment_1 = __importDefault(require("moment"));
const mongoose_1 = __importDefault(require("mongoose"));
const node_crypto_1 = require("node:crypto");
// Create new sync logs schema to store ip address and created date
// No concurrent updates so disable version keys
const newSyncLogsSchema = new mongoose_1.default.Schema({
    _id: { type: String, default: () => (0, node_crypto_1.randomUUID)() },
    expiresAt: {
        default: () => (0, moment_1.default)().add(1, 'days').startOf('day').toDate(),
        type: Date,
    },
    ipAddress: String,
    syncCreated: {
        default: () => new Date(),
        type: Date,
    },
}, {
    versionKey: false,
});
exports.NewSyncLogsModel = mongoose_1.default.model('NewSyncLog', newSyncLogsSchema, 'newsynclogs');
