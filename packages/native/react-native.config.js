module.exports = {
  dependency: {
    platforms: {
      android: {
        componentDescriptors: [
          'ReactNavigationMaterialSymbolViewComponentDescriptor',
          'ReactNavigationWindowInsetsViewComponentDescriptor',
        ],
        cmakeListsPath: 'src/main/jni/CMakeLists.txt',
      },
    },
  },
  spm: {
    name: 'ReactNavigation',
  },
};
