import * as dotenv from 'dotenv';

export const envPath = 'env/environment-cn.env';
const result = dotenv.config({ path: envPath });
if (result.error) {
  console.log('loadEnv:  ', `constructor${JSON.stringify(result.error)}`);
}
process.env = {
  ...process.env,
};

console.log('Loading env');
