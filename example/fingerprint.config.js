const {
  nanoIconsFingerprintSources,
} = require('react-native-nano-icons/fingerprint');

/** @type {import('expo/fingerprint').Config} */
module.exports = {
  extraSources: [
    ...nanoIconsFingerprintSources(__dirname),
    { type: 'dir', filePath: '../patches', reasons: ['patches'] },
  ],
};
