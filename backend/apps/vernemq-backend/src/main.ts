import * as express from 'express';
import * as path from 'path';

const app = express();
app.use(express.urlencoded());
app.use(express.json());
app.use(express.raw());

app.use('/api/v1/assets', express.static(path.join(__dirname, 'assets')));

app.get('/api/v1/query', (req, res) => {
  console.log('auth', JSON.stringify(req.body));
  res.send({ message: 'Welcome to vernemq-backend!' });
});

app.post('/api/v1/register', (req, res) => {
  console.log('register', JSON.stringify(req.body));
  res.send({ message: 'Welcome to vernemq-backend!' });
});

app.post('/api/v1/offline', (req, res) => {
  console.log('offline', JSON.stringify(req.body));
  res.send({ message: 'Welcome to vernemq-backend!' });
});

app.post('/api/v1/gone', (req, res) => {
  console.log('gone', JSON.stringify(req.body));
  res.send({ message: 'Welcome to vernemq-backend!' });
});

app.post('/api/v1/publish', (req, res) => {
  console.log('publish', JSON.stringify(req.body));
  res.send({ message: 'Welcome to vernemq-backend!' });
});

const port = process.env.port || 3333;
const server = app.listen(port, () => {
  console.log(`Listening at http://localhost:${port}/api`);
});
server.on('error', console.error);
