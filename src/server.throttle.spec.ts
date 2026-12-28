import 'jest';
import express from 'express';
import request from 'supertest';
import * as Config from './config';
import * as Server from './server';

describe('Server throttling', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('initApplication: should count requests by the client ip header, not by a forged X-Forwarded-For', async () => {
    const defaults = Config.get(true);
    jest.spyOn(Config, 'get').mockReturnValue({
      ...defaults,
      log: { file: { enabled: false }, stdout: { enabled: false } },
      server: { behindProxy: true, clientIpHeader: 'cf-connecting-ip', relativePath: '/' },
      throttle: { maxRequests: 2, timeWindow: 60000 },
    });
    const app = express();
    Server.initApplication(app);
    app.get('/', (req, res) => {
      res.send('ok');
    });
    app.use(Server.handleError);

    const statusFor = async (clientIp: string, forgedIp: string): Promise<number> => {
      const response = await request(app)
        .get('/')
        .set('CF-Connecting-IP', clientIp)
        .set('X-Forwarded-For', `${forgedIp}, ${clientIp}`);
      return response.status;
    };
    expect(await statusFor('203.0.113.1', '198.51.100.1')).toBe(200);
    expect(await statusFor('203.0.113.1', '198.51.100.2')).toBe(200);
    expect(await statusFor('203.0.113.1', '198.51.100.3')).toBe(429);
    expect(await statusFor('203.0.113.2', '198.51.100.4')).toBe(200);
  });
});
