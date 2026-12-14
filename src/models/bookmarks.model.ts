import mongoose from 'mongoose';
import { convertBytesToUuidString, convertUuidStringToBinary, generateRandomUuid } from '../uuid';

// Interface for bookmarks model
export interface IBookmarks {
  _id?: any;
  bookmarks?: string;
  lastAccessed?: Date;
  lastUpdated?: Date;
  version?: string;
}

// Interface for bookmarks mongoose model
export type IBookmarksModel = mongoose.HydratedDocument<IBookmarks>;

// Create bookmarks schema to store bookmarks sync data
// Store IDs as binary uuid v4 and disable default id properties
// No concurrent updates so disable version keys
const { Binary } = mongoose.mongo;

const bookmarksSchema = new mongoose.Schema(
  {
    _id: {
      type: mongoose.Schema.Types.Buffer,
      get: convertBytesToUuidString,
      set: (idValue: string | InstanceType<typeof Binary>) => {
        if (idValue instanceof Binary) {
          return idValue;
        }

        return convertUuidStringToBinary(idValue as string);
      },
      default: () => generateRandomUuid(),
    },
    bookmarks: String,
    lastAccessed: {
      default: Date,
      type: Date,
    },
    lastUpdated: {
      default: Date,
      type: Date,
    },
    version: String,
  },
  {
    _id: false,
    id: false,
    versionKey: false,
  }
);

export const BookmarksModel = mongoose.model<IBookmarks>('Bookmark', bookmarksSchema, 'bookmarks');
