import mongoose from 'mongoose';
import { randomUUID } from 'node:crypto';
import { InvalidArgumentException, InvalidSyncIdException } from './exception';

const { Binary } = mongoose.mongo;
type Binary = InstanceType<typeof Binary>;

const UUID_HEX_REGEX = /^[0-9a-f]{32}$/i;

export const convertBytesToUuidString = (bytes: Buffer | Uint8Array): string => {
  if (!bytes) {
    return null;
  }

  if (!Buffer.isBuffer(bytes) && !(bytes instanceof Uint8Array)) {
    throw new InvalidArgumentException();
  }

  if (bytes.length !== 16) {
    throw new InvalidArgumentException('Byte array not of the expected size');
  }

  return Buffer.from(bytes).toString('hex');
};

export const convertUuidStringToBinary = (uuidString: string): Binary => {
  if (!uuidString) {
    return null;
  }

  if (typeof uuidString !== 'string') {
    throw new InvalidArgumentException();
  }

  const hex = uuidString.replace(/-/g, '');
  if (!UUID_HEX_REGEX.test(hex)) {
    throw new InvalidSyncIdException('Argument is not a valid UUID string');
  }

  return new Binary(Buffer.from(hex, 'hex'), Binary.SUBTYPE_UUID);
};

export const generateRandomUuid = (): Binary => {
  return convertUuidStringToBinary(randomUUID());
};
