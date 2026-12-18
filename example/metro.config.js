const path = require('path');
const { withMetroConfig } = require('react-native-monorepo-config');

const { getDefaultConfig } = require('@expo/metro-config');
const { withNanoIcons } = require('react-native-nano-icons/metro');

const expoConfig = getDefaultConfig(__dirname);

// Expo serializer reads the assetPlugins from the original config
// So we need to mutate the config object
expoConfig.transformer.assetPlugins = [
  ...expoConfig.transformer.assetPlugins,
  path.resolve(__dirname, 'metro-asset-plugin.config.js'),
];

const defaultConfig = withMetroConfig(expoConfig, {
  root: path.resolve(__dirname, '..'),
  dirname: __dirname,
  conditions: ['@react-navigation/source'],
});

/** @type {import('metro-config').MetroConfig} */
module.exports = withNanoIcons({
  ...defaultConfig,

  resolver: {
    ...defaultConfig.resolver,

    // Metro doesn't treat `woff2` as an asset by default, needed for Material Symbols on Web
    assetExts: [...defaultConfig.resolver.assetExts, 'woff2'],

    resolveRequest: (context, realModuleName, platform) => {
      // We want these packages to work without `react-native-web`
      if (
        platform === 'web' &&
        context.originModulePath.startsWith(
          `${path.resolve(__dirname, '../packages/native')}${path.sep}`
        ) &&
        /^react-native-web(?:\/|$)/.test(realModuleName)
      ) {
        throw new Error(
          `The module '${realModuleName}' should not be imported at runtime from '${context.originModulePath}' on Web.`
        );
      }

      // We mock out these native deps on web
      // This is an additional measure to ensure they don't get added accidentally
      const excludedModules = [
        'react-native-gesture-handler',
        'react-native-reanimated',
        'react-native-page-view',
      ];

      if (platform === 'web' && excludedModules.includes(realModuleName)) {
        throw new Error(
          `The module '${realModuleName}' should not be imported on Web.`
        );
      }

      return defaultConfig.resolver.resolveRequest(
        context,
        realModuleName,
        platform
      );
    },
  },

  server: {
    ...defaultConfig.server,

    enhanceMiddleware: (middleware) => {
      return (req, res, next) => {
        // When an asset is imported outside the project root, it has wrong path on Android
        // So we fix the path to correct one
        if (/\/packages\/.+\.png\?.+$/.test(req.url)) {
          req.url = `/assets/../${req.url}`;
        }

        return middleware(req, res, next);
      };
    },
  },
});
