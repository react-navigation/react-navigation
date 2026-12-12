module.exports = {
  dependency: {
    platforms: {
      android: {
        componentDescriptors: [
          'ReactNavigationMaterialSymbolViewComponentDescriptor',
          'ReactNavigationOverlayInsetsProviderComponentDescriptor',
          'ReactNavigationWindowInsetsViewComponentDescriptor',
        ],
        cmakeListsPath: 'src/main/jni/CMakeLists.txt',
      },
    },
  },
};
