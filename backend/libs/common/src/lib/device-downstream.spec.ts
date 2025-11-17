import * as mqtt from 'mqtt';
import crypto = require('crypto');
import { PubSub } from '@google-cloud/pubsub';
import { createDeviceDownstreamPublisher } from './device-downstream';

jest.setTimeout(10000);

const clientId = crypto.randomBytes(8).toString('hex');

it.each([
  {
    name: 'config',
    pubsubSubscription: `${clientId}-sub-config`,
  },
  {
    name: 'commands',
    pubsubSubscription: `${clientId}-sub-commands`,
  },
])(
  'should publish to $name when data comes to $pubsubSubscription',
  async ({ pubsubSubscription, name }) => {
    // PubSub topics and subscriptions must start with a letter:
    // https://cloud.google.com/pubsub/docs/create-topic#resource_names
    const topic = `a-${pubsubSubscription}-topic`;
    const subscription = `a-${pubsubSubscription}`;

    // this is mandatory in order to use the emulator:
    // https://cloud.google.com/pubsub/docs/emulator#env
    // docs say the port is ranndom but trail and error shows it's always 8085
    process.env.PUBSUB_EMULATOR_HOST = 'localhost:8085';
    const pubsub = new PubSub();
    const [top] = await pubsub.createTopic(topic);
    await pubsub.createSubscription(topic, subscription);

    const publisher = await createDeviceDownstreamPublisher(
      subscription,
      name,
      'amq.topic'
    );

    const hostname = process.env.RABBITMQ_HOSTNAME ?? 'localhost';
    const options = { username: 'device', password: 'device', clientId };
    const client = mqtt.connect(`mqtt://${hostname}`, options);

    const data = Buffer.from(crypto.randomBytes(16).toString('hex'));
    await top.publishMessage({ data, attributes: { deviceId: clientId } });

    // asynchronously subscribe and wait for a single message
    const subscribe = async (client: mqtt.MqttClient): Promise<Buffer> => {
      client.subscribe(`devices/${clientId}/${name}`, { qos: 1 });
      return new Promise((resolve, reject) => {
        client.on('message', (_topic: unknown, msg: Buffer) => resolve(msg));
        client.on('error', (err: unknown) => reject(err));
      });
    };

    const message = await subscribe(client);
    expect(message.toString()).toBe(data.toString());

    client.end();

    await publisher.stop();
    await pubsub.subscription(subscription).delete();
    await pubsub.topic(topic).delete();
    delete process.env.PUBSUB_EMULATOR_HOST;
  }
);
