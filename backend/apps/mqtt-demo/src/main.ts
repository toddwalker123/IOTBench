import { Message } from 'amqplib';

const amqplib = require('amqplib/callback_api');

let total = 0;
let totalCount = 0;


// amqplib.connect('amqp://mqtt-tls-testing.willland-imaging.cn', (err, conn) => {
amqplib.connect('amqp://rabbitMQ-server-svc', (err, conn) => {
  if (err) throw err;
  console.log('Connect amqp');
  // Listener
  conn.createChannel((err, channel) => {
    if (err) throw err;
    console.log('Create channel');

    // testing the events exchange, similar with the online/offline https://www.rabbitMQ.com/event-exchange.html
    channel.consume('device.telemetry', async (msg: Message | null) => {
      // message is Buffer
      console.log('received device telemetry ', total, totalCount, Date.now(), msg.content.toString());
      if (total == 0) {
        console.log('received device telemetry ', total, totalCount, Date.now(), msg.content.toString());
      }
      totalCount++;
      total++;
      if (total >= 10000) {
        total = 0;
        console.log('received device telemetry ', total, totalCount, Date.now());
      }
    },{ noAck: true },);

    channel.consume('device.events', async (msg: Message | null) => {
      // message is Buffer
      if (total == 0) {
        console.log('received device events message ', total, totalCount, Date.now(), msg.content.toString());
      }
      totalCount++;
      total++;
      if (total >= 10000) {
        total = 0;
        console.log('received device events message ', total, totalCount, Date.now());
      }
    }, { noAck: true },);

    channel.consume('device.state', async (msg: Message | null) => {
      // message is Buffer
      if (total == 0) {
        console.log('received device state message ', total, totalCount, Date.now(), msg.content.toString());
      }
      totalCount++;
      total++;
      if (total >= 10000) {
        total = 0;
        console.log('received device state message ', total, totalCount, Date.now());
      }
    },{ noAck: true },);
  });
});
