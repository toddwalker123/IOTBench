import * as amqplib from 'amqplib';
import { PubSub, Message } from '@google-cloud/pubsub';

type DeviceUpstreamPublisher = {
  stop: () => Promise<void>;
};

export const createDeviceDownstreamPublisher = async (
  pubsubSubscription: string,
  topicSuffix: string,
  amqpMqttExchange: string
): Promise<DeviceUpstreamPublisher> => {
  const conn = await amqplib.connect({
    hostname: process.env.AMQP_HOSTNAME ?? 'localhost',
    username: process.env.AMQP_USERNAME ?? 'vector',
    password: process.env.AMQP_PASSWORD ?? 'vector',
  });
  const channel = await conn.createChannel();

  const pubsub = new PubSub();
  const subscription = pubsub.subscription(pubsubSubscription);

  subscription.on('message', (message: Message) => {
    const deviceId = message.attributes.deviceId;
    const routingKey = `devices.${deviceId}.${topicSuffix}`;
    const data = message.data;

    channel.publish(amqpMqttExchange, routingKey, data);
  });

  return {
    stop: async () => {
      await conn.close();
      await subscription.close();
    },
  };
};
