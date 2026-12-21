import { Request } from 'express';
import mongoose from 'mongoose';
import * as os from 'os';
import { LogLevel } from './common/enums';
import * as Config from './config';

// Initialises the database connection using config settings
export const connect = async (
  log?: (level: LogLevel, message: string, req?: Request, err?: Error) => void
): Promise<void> => {
  // Set the db connection options from config settings
  const options: mongoose.ConnectOptions = {
    connectTimeoutMS: Config.get().db.connTimeout,
    tls: Config.get().db.useSRV || Config.get().db.ssl,
    // The MongoDB driver loads 'os' via dynamic import() by default, which fails in Jest's VM
    // (no --experimental-vm-modules) and leaves the handshake without driver metadata
    runtimeAdapters: { os },
  };

  // Configure db credentials
  // XBROWSERSYNC_* is still accepted so existing xBrowserSync deployments can switch over unchanged
  const username = Config.get().db.username || process.env.CRYPTOSYNC_DB_USER || process.env.XBROWSERSYNC_DB_USER;
  const password = Config.get().db.password || process.env.CRYPTOSYNC_DB_PWD || process.env.XBROWSERSYNC_DB_PWD;
  const creds = username && password ? `${encodeURIComponent(username)}:${encodeURIComponent(password)}@` : '';

  // Create mongo connection uri using host and db name defined in config settings
  let dbServerUrl = 'mongodb';
  if (Config.get().db.useSRV) {
    dbServerUrl += `+srv://${creds}${Config.get().db.host}/${Config.get().db.name}`;
  } else {
    dbServerUrl += `://${creds}${Config.get().db.host}:${Config.get().db.port}/${Config.get().db.name}`;
  }
  dbServerUrl += Config.get().db.authSource ? `?authSource=${Config.get().db.authSource}` : '';

  // Connect to the database
  try {
    await mongoose.connect(dbServerUrl, options);
  } catch (err) {
    if ((log ?? undefined) !== undefined) {
      log(LogLevel.Error, 'Unable to connect to database', null, err);
    }
    // Always report the reason, even when logging is disabled. Written directly to stderr:
    // test runners buffer console output and drop it when the process exits.
    process.stderr.write(
      `Unable to connect to database ${Config.get().db.host}:${Config.get().db.port}: ${err?.stack ?? err}\n`
    );
    process.exit(1);
  }
};

// Closes the database connection
export const disconnect = async (): Promise<void> => {
  await mongoose.disconnect();
};
