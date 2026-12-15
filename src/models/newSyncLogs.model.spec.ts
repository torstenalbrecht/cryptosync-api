import 'jest';
import moment from 'moment';
import { convertUuidStringToBinary } from '../uuid';
import { NewSyncLogsModel } from './newSyncLogs.model';

describe('NewSyncLogsModel', () => {
  it('newSyncLogsSchema: should create a default valid UUID', () => {
    const newSyncLogsModel = new NewSyncLogsModel();
    expect(newSyncLogsModel.id).not.toBeNull();
    expect(() => {
      convertUuidStringToBinary(newSyncLogsModel.id);
    }).not.toThrow();
  });

  it('newSyncLogsSchema: should set expiresAt value by default to the start of the following day', () => {
    const newSyncLogsModel = new NewSyncLogsModel();
    expect(newSyncLogsModel.expiresAt).toStrictEqual(moment().add(1, 'days').startOf('day').toDate());
  });

  it('newSyncLogsSchema: should set syncCreated value by default to the current date', () => {
    const newSyncLogsModel = new NewSyncLogsModel();
    expect(newSyncLogsModel.syncCreated.getTime()).toBeCloseTo(moment().toDate().getTime(), -2);
  });

  it('newSyncLogsSchema: should define a TTL index on expiresAt and an index on ipAddress', () => {
    const indexes = NewSyncLogsModel.schema.indexes();
    expect(indexes).toContainEqual([{ expiresAt: 1 }, expect.objectContaining({ expireAfterSeconds: 0 })]);
    expect(indexes).toContainEqual([{ ipAddress: 1 }, expect.anything()]);
  });
});
