import express from 'express';
import { controller } from './mqtt.controller';

export const router = express.Router();

router.post('/mqtt/user', (req: express.Request, res: express.Response) => {
  controller.handleUserAuth(req, res);
});

router.post('/mqtt/resource', (req: express.Request, res: express.Response) => {
  controller.handleResourceRequest(req, res);
});

router.post('/mqtt/topic', (req: express.Request, res: express.Response) => {
  controller.handleTopicRequest(req, res);
});

router.post('/mqtt/vHost', (req: express.Request, res: express.Response) => {
  controller.handleVhostRequest(req, res);
});
