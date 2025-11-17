import * as amqplib from 'amqplib';
import { PubSub } from '@google-cloud/pubsub';

type DeviceUpstreamPublisher = {
  stop: () => Promise<void>;
};

export const createDeviceUpstreamPublisher = async (
  amqpQueue: string,
  pubsubTopic: string
): Promise<DeviceUpstreamPublisher> => {
  const pubsub = new PubSub();
  const topic = pubsub.topic(pubsubTopic);

  const handleMessage = async (msg: amqplib.ConsumeMessage | null) => {
    if (!msg) {
      return;
    }

    const routingKey = msg.fields.routingKey;
    const [, deviceId] = routingKey.split('.');
    const data = msg.content;

    await topic.publishMessage({ data, attributes: { deviceId } });
  };

  const conn = await amqplib.connect({
    hostname: process.env.AMQP_HOSTNAME ?? 'localhost',
    username: process.env.AMQP_USERNAME ?? 'vector',
    password: process.env.AMQP_PASSWORD ?? 'vector',
  });
  const channel = await conn.createChannel();
  channel.consume(amqpQueue, handleMessage, { noAck: true });

  return {
    stop: async () => {
      await conn.close();
      await pubsub.close();
    },
  };
};
