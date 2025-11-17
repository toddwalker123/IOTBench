import crypto = require('crypto');
import { PubSub } from '@google-cloud/pubsub';
import { createClient } from 'redis';
import { createDeviceConfigSaver } from './device-config-store';

const clientId = crypto.randomBytes(8).toString('hex');

it('should store config when it comes pubsub', async () => {
  // PubSub topics and subscriptions must start with a letter:
  // https://cloud.google.com/pubsub/docs/create-topic#resource_names
  const topic = `a-${clientId}-topic`;
  const subscription = `a-${clientId}`;

  // this is mandatory in order to use the emulator:
  // https://cloud.google.com/pubsub/docs/emulator#env
  // docs say the port is ranndom but trail and error shows it's always 8085
  process.env.PUBSUB_EMULATOR_HOST = 'localhost:8085';
  const pubsub = new PubSub();
  const [top] = await pubsub.createTopic(topic);
  await pubsub.createSubscription(topic, subscription);

  const saver = await createDeviceConfigSaver(subscription);

  const data = Buffer.from(crypto.randomBytes(16).toString('hex'));
  await top.publishMessage({ data, attributes: { deviceId: clientId } });

  const redis = createClient();
  redis.on('error', (err) => console.log('Redis Client Error', err));
  await redis.connect();

  const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
  await sleep(500); // wait for the message to be processed and stored

  const config = await redis.get(`config/${clientId}`);
  expect(config).toEqual(data.toString());

  await saver.stop();
  await redis.del(`config/${clientId}`);
  await redis.disconnect();
  await pubsub.subscription(subscription).delete();
  await pubsub.topic(topic).delete();
  delete process.env.PUBSUB_EMULATOR_HOST;
});
