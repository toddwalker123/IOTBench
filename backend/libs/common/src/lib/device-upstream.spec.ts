import * as mqtt from 'mqtt';
import crypto = require('crypto');
import { PubSub, Message } from '@google-cloud/pubsub';
import { createDeviceUpstreamPublisher } from './device-upstream';

jest.setTimeout(30000);

const clientId = crypto.randomBytes(8).toString('hex');

it.each([
  {
    name: 'state',
    amqpQueue: 'vector.state',
    pubsubTopic: `devices/${clientId}/state`,
  },
  {
    name: 'events',
    amqpQueue: 'vector.events',
    pubsubTopic: `devices/${clientId}/events`,
  },
  {
    name: 'events/',
    amqpQueue: 'vector.events',
    pubsubTopic: `devices/${clientId}/events/`,
  },
  {
    name: 'events/telemetry',
    amqpQueue: 'vector.events',
    pubsubTopic: `devices/${clientId}/events/telemetry`,
  },
])(
  'should publish to $name when data comes to $amqpQueue',
  async ({ amqpQueue, pubsubTopic }) => {
    // PubSub topics and subscriptions must start with a letter:
    // https://cloud.google.com/pubsub/docs/create-topic#resource_names
    const topic = `a-${clientId}-topic`;
    const subscription = `a-${clientId}-subscription`;

    // this is mandatory in order to use the emulator:
    // https://cloud.google.com/pubsub/docs/emulator#env
    // docs say the port is ranndom but trail and error shows it's always 8085
    process.env.PUBSUB_EMULATOR_HOST = 'localhost:8085';
    const pubsub = new PubSub();
    await pubsub.createTopic(topic);
    await pubsub.createSubscription(topic, subscription);

    const publisher = await createDeviceUpstreamPublisher(amqpQueue, topic);

    const hostname = process.env.RABBITMQ_HOSTNAME ?? 'localhost';
    const options = { username: 'device', password: 'device', clientId };
    const client = mqtt.connect(`mqtt://${hostname}`, options);

    const payload = crypto.randomBytes(16).toString('hex');
    client.publish(pubsubTopic, payload, { qos: 1 });

    const pullOne = async (): Promise<Message> => {
      const sub = pubsub.subscription(subscription);
      return new Promise((resolve, reject) => {
        sub.on('message', async (msg) => resolve(msg));
        sub.on('error', (err) => reject(err));
      });
    };

    const message = await pullOne();
    expect(message.data.toString()).toBe(payload);
    expect(message.attributes.deviceId).toBe(clientId);

    client.end();

    await publisher.stop();
    await pubsub.subscription(subscription).delete();
    await pubsub.topic(topic).delete();
    delete process.env.PUBSUB_EMULATOR_HOST;
  }
);
