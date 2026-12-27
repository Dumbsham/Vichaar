import { describe, expect, it } from 'vitest';
import { createWorkerContainer, type WorkerConfig } from '../src/container.js';

function baseConfig(overrides: Partial<WorkerConfig> = {}): WorkerConfig {
  return {
    production: true,
    databaseUrl: 'postgres://vichaar:vichaar_pass@localhost:5432/vichaar',
    redisUrl: 'redis://localhost:6379',
    sqsEndpoint: 'http://elasticmq:9324',
    sqsQueueBaseUrl: 'http://elasticmq:9324/queue',
    region: 'ap-south-1',
    tokenSecret: 'a'.repeat(32),
    publicBaseUrl: 'https://demo.example.com',
    emailFrom: 'newsletter@demo.example.com',
    emailProvider: 'stub',
    smtpHost: 'localhost',
    smtpPort: 1025,
    verifiedAddresses: [],
    role: 'pages',
    clickhouseUrl: 'http://clickhouse:8123',
    clickhouseDb: 'vichaar',
    trackingBaseUrl: 'https://demo.example.com',
    trackingSecret: 'b'.repeat(32),
    metricsBasePort: 29100,
    quoteCardDir: '/tmp/vichaar-test-cards',
    publicHtmlDir: '/tmp/vichaar-test-html',
    webOrigin: 'http://web:3000',
    ...overrides,
  };
}

describe('worker production config guards', () => {
  it('rejects HTTP SQS endpoints in strict production mode', () => {
    expect(() => createWorkerContainer(baseConfig())).toThrow(
      'Production queue and public URLs must be configured securely',
    );
  });

  it('rejects missing Cloudflare credentials on pages worker in strict production mode', () => {
    expect(() =>
      createWorkerContainer(
        baseConfig({
          sqsEndpoint: 'https://sqs.ap-south-1.amazonaws.com',
          sqsQueueBaseUrl: 'https://sqs.ap-south-1.amazonaws.com/123456789012',
        }),
      ),
    ).toThrow('Production public pages require CDN purge credentials');
  });

  it('still requires verifiedAddresses for SES even with allowDemoInfra', () => {
    expect(() =>
      createWorkerContainer(baseConfig({ allowDemoInfra: true, emailProvider: 'ses' })),
    ).toThrow('Production queue and public URLs must be configured securely');
  });

  it('still rejects insecure publicBaseUrl even with allowDemoInfra', () => {
    expect(() =>
      createWorkerContainer(
        baseConfig({ allowDemoInfra: true, publicBaseUrl: 'http://demo.example.com' }),
      ),
    ).toThrow('Production queue and public URLs must be configured securely');
  });

  it('still rejects SMTP email provider in production even with allowDemoInfra', () => {
    expect(() =>
      createWorkerContainer(baseConfig({ allowDemoInfra: true, emailProvider: 'smtp' })),
    ).toThrow('SMTP is only for local Mailpit');
  });

  it('allows internal ElasticMQ and optional Cloudflare purge with allowDemoInfra', async () => {
    const worker = createWorkerContainer(baseConfig({ allowDemoInfra: true }));
    await worker.metrics.ready;
    await worker.close();
  });
});
