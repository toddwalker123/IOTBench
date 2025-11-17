const { merge } = require('webpack-merge');
const CopyWebpackPlugin = require('copy-webpack-plugin');

module.exports = (config, context) => {
  return merge(config, {
    plugins: [
      new CopyWebpackPlugin({
        patterns: [{ from: 'env', to: 'env' }],
      }),
    ],
  });
};
