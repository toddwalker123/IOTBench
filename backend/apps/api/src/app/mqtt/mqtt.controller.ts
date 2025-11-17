import express from 'express';

export class MqttController {
  public handleUserAuth(req: express.Request, res: express.Response) {
    console.log('handleUserAuth', JSON.stringify(req.body));
    const param = req.body as {
      username: string;
      password: string;
      client_id?: string;
    };
    if (param.username === 'guest') {
      res.status(200).send('allow management');
      return;
    }
    // for topology operator to create the user, queue, exchange..etc
    if (param.username.startsWith('default_user_')) {
      res.status(200).send('allow administrator');
      return;
    }
    if (param.username === 'admin') {
      res.status(200).send('allow administrator');
      return;
    }
    res.status(200).send('allow');
  }

  public handleVhostRequest(req: express.Request, res: express.Response) {
    res.status(200).send('allow');
  }

  public handleResourceRequest(req: express.Request, res: express.Response) {
    res.status(200).send('allow');
  }

  public handleTopicRequest(req: express.Request, res: express.Response) {
    res.status(200).send('allow');
  }
}

export const controller = new MqttController();
