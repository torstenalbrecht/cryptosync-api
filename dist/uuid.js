"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateRandomUuid = exports.convertUuidStringToBinary = exports.convertBytesToUuidString = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const node_crypto_1 = require("node:crypto");
const exception_1 = require("./exception");
const { Binary } = mongoose_1.default.mongo;
const UUID_HEX_REGEX = /^[0-9a-f]{32}$/i;
const convertBytesToUuidString = (bytes) => {
    if (!bytes) {
        return null;
    }
    if (!Buffer.isBuffer(bytes) && !(bytes instanceof Uint8Array)) {
        throw new exception_1.InvalidArgumentException();
    }
    if (bytes.length !== 16) {
        throw new exception_1.InvalidArgumentException('Byte array not of the expected size');
    }
    return Buffer.from(bytes).toString('hex');
};
exports.convertBytesToUuidString = convertBytesToUuidString;
const convertUuidStringToBinary = (uuidString) => {
    if (!uuidString) {
        return null;
    }
    if (typeof uuidString !== 'string') {
        throw new exception_1.InvalidArgumentException();
    }
    const hex = uuidString.replace(/-/g, '');
    if (!UUID_HEX_REGEX.test(hex)) {
        throw new exception_1.InvalidSyncIdException('Argument is not a valid UUID string');
    }
    return new Binary(Buffer.from(hex, 'hex'), Binary.SUBTYPE_UUID);
};
exports.convertUuidStringToBinary = convertUuidStringToBinary;
const generateRandomUuid = () => {
    return (0, exports.convertUuidStringToBinary)((0, node_crypto_1.randomUUID)());
};
exports.generateRandomUuid = generateRandomUuid;
