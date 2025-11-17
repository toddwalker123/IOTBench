import { Message, PubSub } from '@google-cloud/pubsub';

(async () => {
  // process.env.PUBSUB_EMULATOR_HOST = 'my-pubsub:8085';
  process.env.PUBSUB_EMULATOR_HOST = 'localhost:8085';
  process.env.GOOGLE_CLOUD_PROJECT = 'test-project';
  const clientId = 'testing';
  const topic = `a-${clientId}-topic`;
  const pubsubSubscription = `a-${clientId}-sub`;

  const pubsub = new PubSub();
  // const [top] = await pubsub.createTopic(topic);
  await pubsub.createTopic(topic);
  await pubsub.createSubscription(topic, pubsubSubscription);
  // await top.publishMessage({  attributes: { deviceId: clientId } });
  const subscription = pubsub.subscription(pubsubSubscription);

  subscription.on('message', async (message: Message) => {
    console.log('pubsub subscription data', message.data.toString());
    console.log('pubsub subscription attributes', message.attributes);
  });
})();

// (async () => {
//   const amqpSubscribeQueue =
//     process.env.AMQP_SUBSCRIBE_QUEUE ?? 'vector.subscribe';
//   const amqpMqttExchange = process.env.AMQP_MQTT_EXCHANGE ?? 'amq.topic';
//   await createDeviceConfigRetainer(amqpSubscribeQueue, amqpMqttExchange);
// })();
