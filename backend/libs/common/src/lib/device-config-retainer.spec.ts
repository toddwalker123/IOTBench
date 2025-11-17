import * as mqtt from 'mqtt';
import { createClient } from 'redis';
import crypto = require('crypto');
import { createDeviceConfigRetainer } from './device-config-retainer';

const redis = createClient();
const clientId = crypto.randomBytes(8).toString('hex');
const deviceConfig = crypto.randomBytes(8).toString('hex');

let retainer = null;

beforeAll(async () => {
  redis.on('error', (err) => console.log('Redis Client Error', err));
  await redis.connect();
  await redis.set(`config/${clientId}`, deviceConfig);

  retainer = await createDeviceConfigRetainer('vector.subscribe', 'amq.topic');
});

afterAll(async () => {
  await redis.del(clientId);
  await redis.disconnect();

  await retainer.stop();
});

it('should publish device config on device subscription', async () => {
  const hostname = process.env.RABBITMQ_HOSTNAME ?? 'localhost';
  const options = { username: 'device', password: 'device', clientId };
  const client = mqtt.connect(`mqtt://${hostname}`, options);

  // asynchronously subscribe and wait for a single message
  const subscribe = async (client: mqtt.MqttClient) => {
    client.subscribe(`devices/${clientId}/config`, { qos: 1 });
    return new Promise((resolve, reject) => {
      client.on('message', (_topic: unknown, msg: Buffer) => resolve(msg));
      client.on('error', (err: unknown) => reject(err));
    });
  };

  const message = await subscribe(client);
  expect(message.toString()).toBe(deviceConfig);

  client.end();
});
