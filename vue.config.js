const path = require('path');

module.exports = {
  configureWebpack: {
    watchOptions: {
      poll: 1000,
    },
  },
  devServer: {
    watchFiles: {
      paths: [path.resolve(__dirname, 'config.json')],
      options: {
        usePolling: true,
      },
    },
  },
};
