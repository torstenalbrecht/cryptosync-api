import { Request } from 'express';
import * as Config from '../config';
import { ServiceNotAvailableException } from '../exception';

// Throws an error if the service status is set to offline in config
export const checkServiceAvailability = (): void => {
  if (!Config.get().status.online) {
    throw new ServiceNotAvailableException();
  }
};

// Extracts the client's ip address from a given request
export const getClientIpAddress = (req: Request): string => {
  if (!req) {
    return null;
  }

  // Behind a proxy that sets a trusted client IP header (e.g. Cloudflare: cf-connecting-ip), use it
  const header = Config.get().server?.clientIpHeader;
  if (header) {
    const value = req.headers?.[header.toLowerCase()];
    const ip = (Array.isArray(value) ? value[0] : value)?.split(',')[0].trim();
    if (ip) {
      return ip;
    }
  }

  return req.ip || null;
};
