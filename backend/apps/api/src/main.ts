import express from 'express';
import { router as mqttRouter } from './app/mqtt/mqtt.router';
import { router as healthRouter } from './app/health/health.router';

const app = express();

function initializeExpress() {
  app.use(express.urlencoded());
  app.use('/', mqttRouter);
  app.use('/', healthRouter);
}

initializeExpress();
app.listen('6666', () => {
  console.log('start the service v2.0.0 6666');
});
