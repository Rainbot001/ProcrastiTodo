// Test that babel-preset-expo resolves inside a simulated worker context
process.env.NODE_PATH = __dirname + '/node_modules';
require('module').Module._initPaths();
try {
  const resolved = require.resolve('babel-preset-expo');
  console.log('babel-preset-expo resolved to:', resolved);
  const preset = require('babel-preset-expo');
  console.log('babel-preset-expo loaded successfully');
  console.log('API type:', typeof preset);
} catch(e) {
  console.error('FAILED:', e.message);
  console.error(e.stack);
}