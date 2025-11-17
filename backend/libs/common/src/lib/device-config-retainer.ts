import * as amqplib from 'amqplib';
// import { createClient } from 'redis';

type DeviceConfigRetainer = {
  stop: () => Promise<void>;
};

export const createDeviceConfigRetainer = async (
  amqpSubscribeQueue: string,
  amqpMqttExchange: string
): Promise<DeviceConfigRetainer> => {
  // const redis = createClient();
  // redis.on('error', (err) => console.log('Redis Client Error', err));
  // await redis.connect();

  const conn = await amqplib.connect({
    hostname: process.env.AMQP_HOSTNAME ?? 'localhost',
    username: process.env.AMQP_USERNAME ?? 'vector',
    password: process.env.AMQP_PASSWORD ?? 'vector',
  });

  const send_channel = await conn.createChannel();

  const handleMessage = async (msg: amqplib.ConsumeMessage | null) => {
    if (!msg) {
      return;
    }

    // filter out non-subscription events
    const name = msg.properties.headers.destination_name;
    if (!name.startsWith('mqtt-subscription-')) {
      return;
    }

    // parse out the client id and construct the queue name
    const clientId = name.split('-')[2].slice(0, -4);
    const topic = `devices/${clientId}/config`;
    const amqpQueue = topic.replaceAll('/', '.');
    //
    // const config = await redis.get(`config/${clientId}`);
    // if (!config) {
    //   return;
    // }
    const message = Buffer.from(config);

    send_channel.publish(amqpMqttExchange, amqpQueue, message);
  };

  const recv_channel = await conn.createChannel();
  recv_channel.consume(amqpSubscribeQueue, handleMessage, { noAck: true });

  return {
    stop: async () => {
      await recv_channel.close();
      await send_channel.close();
      await conn.close();
      await redis.disconnect();
    },
  };
};
