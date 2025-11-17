import { createClient } from 'redis';
import { PubSub, Message } from '@google-cloud/pubsub';

type DeviceConfigSaver = {
  stop: () => Promise<void>;
};

export const createDeviceConfigSaver = async (
  pubsubSubscription: string
): Promise<DeviceConfigSaver> => {
  const redis = createClient();
  redis.on('error', (err) => console.log('Redis Client Error', err));
  await redis.connect();

  const pubsub = new PubSub();
  const subscription = pubsub.subscription(pubsubSubscription);

  subscription.on('message', async (message: Message) => {
    const deviceId = message.attributes.deviceId;
    const data = message.data;
    await redis.set(`config/${deviceId}`, data);
  });

  return {
    stop: async () => {
      await subscription.close();
      await redis.disconnect();
    },
  };
};
