import moment from 'moment';
import mongoose from 'mongoose';
import { randomUUID } from 'node:crypto';

// Interface for new sync log model
export interface INewSyncLog {
  expiresAt?: Date;
  ipAddress?: string;
  syncCreated?: Date;
}

export type INewSyncLogsModel = mongoose.HydratedDocument<INewSyncLog>;

// Create new sync logs schema to store ip address and created date
// No concurrent updates so disable version keys
const newSyncLogsSchema = new mongoose.Schema(
  {
    _id: { type: String, default: () => randomUUID() },
    expiresAt: {
      default: () => moment().add(1, 'days').startOf('day').toDate(),
      type: Date,
    },
    ipAddress: String,
    syncCreated: {
      default: () => new Date(),
      type: Date,
    },
  },
  {
    versionKey: false,
  }
);

// Logs expire at the start of the following day (TTL index) so IP addresses are only kept for the daily new
// syncs limit; previously these indexes had to be created manually
newSyncLogsSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
newSyncLogsSchema.index({ ipAddress: 1 });

export const NewSyncLogsModel = mongoose.model<INewSyncLog>('NewSyncLog', newSyncLogsSchema, 'newsynclogs');
