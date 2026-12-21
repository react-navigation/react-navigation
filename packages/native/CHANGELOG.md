# Change Log

All notable changes to this project will be documented in this file.
See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.

# [8.0.0-alpha.53](https://github.com/react-navigation/react-navigation/compare/%40react-navigation%2Fnative%408.0.0-alpha.52...%40react-navigation%2Fnative%408.0.0-alpha.53) (2026-12-21)

### Bug Fixes

* fix persitence serializer ignoring parse without stringify ([f08d23c](https://github.com/react-navigation/react-navigation/commit/f08d23c89f62aca5893e068e3635f32081326669)) - by @satya164
* keep memory history in sync with browser history limits ([9243b12](https://github.com/react-navigation/react-navigation/commit/9243b124ed02888a7dee33a460c5d234790185a3)) - by @satya164

# [8.0.0-alpha.52](https://github.com/react-navigation/react-navigation/compare/%40react-navigation%2Fnative%408.0.0-alpha.51...%40react-navigation%2Fnative%408.0.0-alpha.52) (2026-12-15)

### Bug Fixes

* correctly set default SFSymbol color ([dfffd3e](https://github.com/react-navigation/react-navigation/commit/dfffd3ecc0a3864f0b3ae137682097f3d3f095b4)) - by @satya164
* fix copying material symbol in some scenarios on windows ([7a4f137](https://github.com/react-navigation/react-navigation/commit/7a4f1377a4e9dc4220e3f01695594c894900c2f5)), closes [#13363](https://github.com/react-navigation/react-navigation/issues/13363) - by @satya164
* handle negative wiggle angle, invalid speed and zero repeat count in SFSymbol ([2efa8c7](https://github.com/react-navigation/react-navigation/commit/2efa8c759fb00caac7c23a042adee988b8042492)) - by @satya164
* improve tvOS, macOS and windows compatibility ([981a63b](https://github.com/react-navigation/react-navigation/commit/981a63bc1f5b8a3df06df171c2f84b031eaf58a1)) - by @satya164
* keep insets in sync with edges and measurements in LayoutRegionView ([e34a70c](https://github.com/react-navigation/react-navigation/commit/e34a70c2745a1553b91f762e22d4b3fae543b921)) - by @satya164
* return the delegate from MaterialSymbolViewManager ([8fd0008](https://github.com/react-navigation/react-navigation/commit/8fd000872f52a2ea725e6deed6cce1481cf38569)) - by @satya164
* swap insets for flipped views in LayoutRegionView ([271476a](https://github.com/react-navigation/react-navigation/commit/271476a4b02675cf7ac6ddd1927bfba0ee688b1a)) - by @satya164

### Features

* add a LiquidGlassView component to native ([#13311](https://github.com/react-navigation/react-navigation/issues/13311)) ([c848996](https://github.com/react-navigation/react-navigation/commit/c848996503420d9d796f181e7fbb7045b88b994d)) - by @satya164
* add a WindowInsetsView component on Android ([a9db5f8](https://github.com/react-navigation/react-navigation/commit/a9db5f8ffd9b7e7974fd3a4f23c823aa3dee7c38)) - by @satya164
* add region: 'margins' to UNSTABLE_LayoutRegionView ([216b1b9](https://github.com/react-navigation/react-navigation/commit/216b1b96285bef194e838e466e2af35e15ca813c)) - by @satya164
* add support for swiftpm ([#13365](https://github.com/react-navigation/react-navigation/issues/13365)) ([8d6c6eb](https://github.com/react-navigation/react-navigation/commit/8d6c6eb543c1b05be709ae22bb413f85510ee898)) - by @satya164
* add UNSTABLE_ReservedRegions component on iOS 27.1 ([#13318](https://github.com/react-navigation/react-navigation/issues/13318)) ([e46573d](https://github.com/react-navigation/react-navigation/commit/e46573d2ed12cacb8bdd03bdcddb646e9d7523ff)) - by @satya164
* rework CornerInset to LayoutRegionView and remove need for relayout ([#13312](https://github.com/react-navigation/react-navigation/issues/13312)) ([8a2721c](https://github.com/react-navigation/react-navigation/commit/8a2721cce1710a219e507e07bc2aae75380fd123)) - by @satya164
* support animated events for onInsetsChange in LayoutRegionView ([7a3e1b8](https://github.com/react-navigation/react-navigation/commit/7a3e1b87dc05619841d1f8e4d936b73ba5bffe6a)) - by @satya164
* use linking stringify and parse when persisting state ([#13205](https://github.com/react-navigation/react-navigation/issues/13205)) ([f94ad93](https://github.com/react-navigation/react-navigation/commit/f94ad9386f19af94b81514c765b8529673c6e554)) - by @satya164

# [8.0.0-alpha.51](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@8.0.0-alpha.50...@react-navigation/native@8.0.0-alpha.51) (2026-10-13)

### Bug Fixes

* correctly set size for material symbol ([b0e0a5e](https://github.com/react-navigation/react-navigation/commit/b0e0a5e9a3ea4d2ba99f73bac812a41b022cd9d1)) - by @satya164
* fallback to images when material symbols are not available ([8a45f3d](https://github.com/react-navigation/react-navigation/commit/8a45f3d06ecd2b2ced29e27a4d6d680b51e2c4d6)) - by @satya164
* propagate layout direction to sf symbols ([3cdc6f1](https://github.com/react-navigation/react-navigation/commit/3cdc6f1dd6dcbf381ade32b1b84c44ba9d0a0620)) - by @satya164
* remove unnecessary text from material symbol view ([8e1b7ed](https://github.com/react-navigation/react-navigation/commit/8e1b7ed901182e361f8506d99f49eaa83996cbc5)) - by @satya164

### Features

* accept a direction option in MaterialSymbol.getImageSource ([7ce51a6](https://github.com/react-navigation/react-navigation/commit/7ce51a6977e9767379eaafd886b88200462f998d)) - by @satya164
* add support for extending SFSymbol name types ([#13166](https://github.com/react-navigation/react-navigation/issues/13166)) ([4ba764e](https://github.com/react-navigation/react-navigation/commit/4ba764e041a96691fa2e0e4052452ebe90f5af7c)) - by @satya164
* add support for filled material symbols and reduce size ([#13274](https://github.com/react-navigation/react-navigation/issues/13274)) ([d6c10f5](https://github.com/react-navigation/react-navigation/commit/d6c10f5390ce4c54d9b205e0c080ff3d7fff9441)) - by @satya164
* automatically mirror material symbols on android in RTL ([#13281](https://github.com/react-navigation/react-navigation/issues/13281)) ([b9c9fe6](https://github.com/react-navigation/react-navigation/commit/b9c9fe6ea9b8fcf32f49cb04045d944c1ee86a87)) - by @satya164

# [8.0.0-alpha.50](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@8.0.0-alpha.49...@react-navigation/native@8.0.0-alpha.50) (2026-10-02)

**Note:** Version bump only for package @react-navigation/native

# [8.0.0-alpha.49](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@8.0.0-alpha.48...@react-navigation/native@8.0.0-alpha.49) (2026-09-29)

### Bug Fixes

* support `| undefined` to better work with `exactOptionalPropertyTypes` ([a9f81b8](https://github.com/react-navigation/react-navigation/commit/a9f81b8cf26260f1caeb7a89bfb214eb9483eb69)) - by @satya164

### Features

* add a `tabBarRepeatedPressBehavior` option to tabs ([746e27b](https://github.com/react-navigation/react-navigation/commit/746e27bf0e2b290f8b974198218e6f58209c812c)) - by @satya164

### BREAKING CHANGES

* this also removes `NavigationMetaContext` as it's now
unused.

# [8.0.0-alpha.48](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@8.0.0-alpha.47...@react-navigation/native@8.0.0-alpha.48) (2026-09-22)

### Bug Fixes

* handle browser back from committed navigation state ([6870eda](https://github.com/react-navigation/react-navigation/commit/6870eda74a9fe94a3c7207fa0d473df8d6a67a2a)) - by @

# [8.0.0-alpha.47](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@8.0.0-alpha.46...@react-navigation/native@8.0.0-alpha.47) (2026-09-19)

### Bug Fixes

* avoid loading fonts for cached material symbol images ([26209d0](https://github.com/react-navigation/react-navigation/commit/26209d0d71ad189fc10724e615e1677185d17ec2)) - by @satya164
* handle AGP9's built-in kotlin support ([#13252](https://github.com/react-navigation/react-navigation/issues/13252)) ([273e688](https://github.com/react-navigation/react-navigation/commit/273e688fd32ec9c1a4332fa7ee7096633aa8d594)) - by @satya164

# [8.0.0-alpha.46](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@8.0.0-alpha.45...@react-navigation/native@8.0.0-alpha.46) (2026-09-15)

**Note:** Version bump only for package @react-navigation/native

# [8.0.0-alpha.45](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@8.0.0-alpha.44...@react-navigation/native@8.0.0-alpha.45) (2026-09-14)

* refactor!: use a render callback instead of NavigationContent for custom navigators (#13238) ([c9c119e](https://github.com/react-navigation/react-navigation/commit/c9c119e13716ab82862c0cdddab2c84a4d3832ad)), closes [#13238](https://github.com/react-navigation/react-navigation/issues/13238) - by @satya164

### Bug Fixes

* use reactApplicationContext.currentActivity in MaterialSymbolModule ([#13235](https://github.com/react-navigation/react-navigation/issues/13235)) ([b0352b5](https://github.com/react-navigation/react-navigation/commit/b0352b55aecce1aba921ec7a7b3ad66a23c038cb)) - by @eduardoborges

### BREAKING CHANGES

* this changes the API for custom navigators:

```diff
-const { NavigationContent } = useNavigationBuilder(Router, props);
+const { render } = useNavigationBuilder(Router, props);

-return (
-  <NavigationContent>
-    <NavigatorView />
-  </NavigationContent>
+return render(
+  <NavigatorView />
 );
```

custom navigators now must use the returned `render` function from
`useNavigationBuilder` instead of the `NavigationContent`.

the previous API isn't feasible while maintaining concurrent safety.

# [8.0.0-alpha.44](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@8.0.0-alpha.43...@react-navigation/native@8.0.0-alpha.44) (2026-08-26)

### Bug Fixes

* prevent state reset when history.go() takes longer than timeout on web ([#13217](https://github.com/react-navigation/react-navigation/issues/13217)) ([fc82c1b](https://github.com/react-navigation/react-navigation/commit/fc82c1b69797d169847f4950fc5f858830c2142f)), closes [#11145](https://github.com/react-navigation/react-navigation/issues/11145) - by @collectioneur

# [8.0.0-alpha.43](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@8.0.0-alpha.42...@react-navigation/native@8.0.0-alpha.43) (2026-08-19)

### Bug Fixes

* ensure linking actions are handled by root navigator ([901b9bf](https://github.com/react-navigation/react-navigation/commit/901b9bff07a5aba9ac5fee7f4d9146ed564dbbb0)) - by @satya164
* fix return type of getRootState ([ed851e7](https://github.com/react-navigation/react-navigation/commit/ed851e7ca42b07c96dd09903e475a2c3d50c3125)) - by @satya164
* update useScrollToTop type so SectionList ref works under RN 0.87 strict types ([#13221](https://github.com/react-navigation/react-navigation/issues/13221)) ([2396be6](https://github.com/react-navigation/react-navigation/commit/2396be64da6c3be102b6e3e9e6bd7ba743d405bd)) - by @ErfanBagheri404
* use namespace import for RCTFabricComponentsPlugins ([cec5e05](https://github.com/react-navigation/react-navigation/commit/cec5e05aa7f329f624a34858f8d89c27daa72a87)) - by @satya164
* use root navigation for dispatching actions for links ([76b74cd](https://github.com/react-navigation/react-navigation/commit/76b74cdecafe32db9feb4427aa422b925b483b73)) - by @satya164

# [8.0.0-alpha.42](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@8.0.0-alpha.41...@react-navigation/native@8.0.0-alpha.42) (2026-08-10)

**Note:** Version bump only for package @react-navigation/native

# [8.0.0-alpha.41](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@8.0.0-alpha.40...@react-navigation/native@8.0.0-alpha.41) (2026-08-06)

### Bug Fixes

* accept only plain style object for components ([66feaf2](https://github.com/react-navigation/react-navigation/commit/66feaf275e6244b8bdcde5372acdc3c94ef18742)) - by @satya164
* remove usage of deprecated APIs and prepare for strict api ([060c263](https://github.com/react-navigation/react-navigation/commit/060c263562a9ffb62393037238d180b44bdedd03)) - by @satya164

### Features

* add support for custom stringify and parse in persistor ([5b8857d](https://github.com/react-navigation/react-navigation/commit/5b8857d29dec42b5a121081e0a4869aa125dc51a)) - by @satya164

# [8.0.0-alpha.40](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@8.0.0-alpha.39...@react-navigation/native@8.0.0-alpha.40) (2026-07-27)

### Bug Fixes

* ensure resetRoot always resets the root navigator's state ([423482f](https://github.com/react-navigation/react-navigation/commit/423482f8f0042dedebdeebf1b53c91089ad0f814)) - by @satya164
* improve useNavigationState with concurrent rendering ([#13196](https://github.com/react-navigation/react-navigation/issues/13196)) ([2799698](https://github.com/react-navigation/react-navigation/commit/2799698af35962cbd1a67cd9e3a038805035adab)) - by @satya164

### Features

* make native package work without react-native-web ([#13195](https://github.com/react-navigation/react-navigation/issues/13195)) ([abc56cc](https://github.com/react-navigation/react-navigation/commit/abc56ccfbd9b6fba5656ef5c108a88753ebf2eb9)) - by @satya164
* support custom asset-catalog symbols in SFSymbol ([#13167](https://github.com/react-navigation/react-navigation/issues/13167)) ([6044a79](https://github.com/react-navigation/react-navigation/commit/6044a793d97d8dad5bfaedc58b8e543b36910a42)) - by @stachbial

# [8.0.0-alpha.39](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@8.0.0-alpha.38...@react-navigation/native@8.0.0-alpha.39) (2026-07-22)

**Note:** Version bump only for package @react-navigation/native

# [8.0.0-alpha.38](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@8.0.0-alpha.37...@react-navigation/native@8.0.0-alpha.38) (2026-07-21)

### Bug Fixes

* exclude unsupported platforms for native components ([af626a6](https://github.com/react-navigation/react-navigation/commit/af626a6108141ebc0522257ed0073ed018d07ea5)) - by @satya164
* fix state events and url when navigator mounts later ([d2ef669](https://github.com/react-navigation/react-navigation/commit/d2ef66915f479354493213886398656967948104)) - by @satya164

# [8.0.0-alpha.37](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@8.0.0-alpha.36...@react-navigation/native@8.0.0-alpha.37) (2026-07-17)

**Note:** Version bump only for package @react-navigation/native

# [8.0.0-alpha.36](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@8.0.0-alpha.35...@react-navigation/native@8.0.0-alpha.36) (2026-07-16)

### Bug Fixes

* cleanup stale listener after failed browser navigation ([51c301c](https://github.com/react-navigation/react-navigation/commit/51c301ce9a1adecc7e0988735864f61deebc65aa)) - by @satya164
* clone action for links to make subsequent navigation work ([e0c3b8a](https://github.com/react-navigation/react-navigation/commit/e0c3b8a0c19b481a69691fad507a9f94459af902)) - by @satya164
* fix handling target _self, _blank etc. in link ([22f2657](https://github.com/react-navigation/react-navigation/commit/22f2657e98f2a8d17238ccd26afe4975cba59478)) - by @satya164
* handle link actions, hrefs, and disabled state correctly ([#13152](https://github.com/react-navigation/react-navigation/issues/13152)) ([6623694](https://github.com/react-navigation/react-navigation/commit/66236944bca79b639d5524c145e9fec9c3e14f6d)) - by @satya164

### Features

* add in prop to useLinkProps, Link & Button ([#13182](https://github.com/react-navigation/react-navigation/issues/13182)) ([797c843](https://github.com/react-navigation/react-navigation/commit/797c8436b3a46c35537b54e81ef878bc3d8bbe8a)) - by @satya164

# [8.0.0-alpha.35](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@8.0.0-alpha.34...@react-navigation/native@8.0.0-alpha.35) (2026-07-08)

**Note:** Version bump only for package @react-navigation/native

# [8.0.0-alpha.34](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@8.0.0-alpha.33...@react-navigation/native@8.0.0-alpha.34) (2026-07-08)

### Bug Fixes

* handle interrupted rollback when browser back is prevented ([f641a65](https://github.com/react-navigation/react-navigation/commit/f641a6555e0d8cb977e93885000e4a3428b1a474)) - by @satya164
* keep syncing history after an error during sync ([78e9f92](https://github.com/react-navigation/react-navigation/commit/78e9f928cd7485786d13ae72ab4ce49aaa0367a4)) - by @satya164
* track history delta from popstate to detect browser-caused changes ([9c85b97](https://github.com/react-navigation/react-navigation/commit/9c85b97f7da09b1ada1280395c701c2aa9984cc6)) - by @satya164
* update browser url after commit instead of on navigation ([5478a62](https://github.com/react-navigation/react-navigation/commit/5478a62255df8ab34f0847a1392e1e7c02f0d029)) - by @satya164
* validate linking config only on changes ([ace7ce2](https://github.com/react-navigation/react-navigation/commit/ace7ce2d4ddc4b0cf4d4641a450aa27b527749c2)) - by @satya164

### Features

* wrap navigations in startTransition by default ([#13171](https://github.com/react-navigation/react-navigation/issues/13171)) ([cfbbd4c](https://github.com/react-navigation/react-navigation/commit/cfbbd4c9084dc704fc9c9b76302e39146bddf0dd)) - by @satya164

# [8.0.0-alpha.33](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@8.0.0-alpha.32...@react-navigation/native@8.0.0-alpha.33) (2026-06-18)

### Bug Fixes

* rollback history if update was prevented ([4a81df8](https://github.com/react-navigation/react-navigation/commit/4a81df877a96481c4d837835cf5dc43749a00a59)) - by @satya164

### Features

* update material symbol fonts ([cfdef21](https://github.com/react-navigation/react-navigation/commit/cfdef21a2d6c829336de83bd0ac819e5639b7452)) - by @satya164

# [8.0.0-alpha.32](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@8.0.0-alpha.31...@react-navigation/native@8.0.0-alpha.32) (2026-06-11)

**Note:** Version bump only for package @react-navigation/native

# [8.0.0-alpha.31](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@8.0.0-alpha.30...@react-navigation/native@8.0.0-alpha.31) (2026-06-10)

**Note:** Version bump only for package @react-navigation/native

# [8.0.0-alpha.30](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@8.0.0-alpha.29...@react-navigation/native@8.0.0-alpha.30) (2026-06-09)

**Note:** Version bump only for package @react-navigation/native

# [8.0.0-alpha.29](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@8.0.0-alpha.28...@react-navigation/native@8.0.0-alpha.29) (2026-06-08)

### Features

* add standard navigation compatibility ([#13124](https://github.com/react-navigation/react-navigation/issues/13124)) ([ef2a900](https://github.com/react-navigation/react-navigation/commit/ef2a900c530eff05c0a976b2c3280368b00dda9d)) - by @satya164
* add support for shared URLs in linking config ([#13131](https://github.com/react-navigation/react-navigation/issues/13131)) ([42bad76](https://github.com/react-navigation/react-navigation/commit/42bad76636c20f8c52b91785a933a60eed6250c8)) - by @satya164

# [8.0.0-alpha.28](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@8.0.0-alpha.27...@react-navigation/native@8.0.0-alpha.28) (2026-05-25)

**Note:** Version bump only for package @react-navigation/native

# [8.0.0-alpha.27](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@8.0.0-alpha.26...@react-navigation/native@8.0.0-alpha.27) (2026-05-25)

### Features

* rework server rendering API ([#13118](https://github.com/react-navigation/react-navigation/issues/13118)) ([9cba5d5](https://github.com/react-navigation/react-navigation/commit/9cba5d5bb8d11f3b6c3dc7266a020be0451c985c)) - by @satya164

# [8.0.0-alpha.26](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@8.0.0-alpha.25...@react-navigation/native@8.0.0-alpha.26) (2026-05-19)

**Note:** Version bump only for package @react-navigation/native

# [8.0.0-alpha.25](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@8.0.0-alpha.24...@react-navigation/native@8.0.0-alpha.25) (2026-05-15)

**Note:** Version bump only for package @react-navigation/native

# 8.0.0-alpha.24 (2026-05-11)

**Note:** Version bump only for package @react-navigation/native

# [8.0.0-alpha.23](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@8.0.0-alpha.22...@react-navigation/native@8.0.0-alpha.23) (2026-05-08)

### Bug Fixes

* don't log error for URL parsing ([f81c300](https://github.com/react-navigation/react-navigation/commit/f81c30073346bd2806d4c971196c738d1f0d6151)) - by @

### Features

* add fallback material themes for older Android ([77716d4](https://github.com/react-navigation/react-navigation/commit/77716d44000e41b0c5a584c184de9a2623d75d8e)) - by @

# [8.0.0-alpha.22](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@8.0.0-alpha.21...@react-navigation/native@8.0.0-alpha.22) (2026-05-08)

### Bug Fixes

* fix linking prefix matching host with additional characters ([1e8ccb1](https://github.com/react-navigation/react-navigation/commit/1e8ccb1935a5032759aa69bd7cacf761a522e6ec)) - by @satya164
* fix URLs with hashes not being matched correctly ([cba735f](https://github.com/react-navigation/react-navigation/commit/cba735fe3eed7e743597aa808102855e9ebcaaa9)) - by @satya164
* handle errors in parsing query params gracefully ([2a3fd56](https://github.com/react-navigation/react-navigation/commit/2a3fd56ff7c7f6a5ad4c2d08d752de74706b9d98)) - by @satya164

# [8.0.0-alpha.21](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@8.0.0-alpha.20...@react-navigation/native@8.0.0-alpha.21) (2026-05-05)

**Note:** Version bump only for package @react-navigation/native

# [8.0.0-alpha.20](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@8.0.0-alpha.19...@react-navigation/native@8.0.0-alpha.20) (2026-04-24)

**Note:** Version bump only for package @react-navigation/native

# [8.0.0-alpha.19](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@8.0.0-alpha.18...@react-navigation/native@8.0.0-alpha.19) (2026-04-15)

**Note:** Version bump only for package @react-navigation/native

# [8.0.0-alpha.18](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@8.0.0-alpha.17...@react-navigation/native@8.0.0-alpha.18) (2026-04-13)

**Note:** Version bump only for package @react-navigation/native

# [8.0.0-alpha.17](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@8.0.0-alpha.16...@react-navigation/native@8.0.0-alpha.17) (2026-03-30)

### Bug Fixes

* use activity for resolving platform color ([6693a44](https://github.com/react-navigation/react-navigation/commit/6693a445ee3cb7cacf1151b4007af60740c0ccc9)) - by @satya164

# [8.0.0-alpha.16](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@8.0.0-alpha.15...@react-navigation/native@8.0.0-alpha.16) (2026-03-23)

### Features

* add `with` method to static configuration ([604854f](https://github.com/react-navigation/react-navigation/commit/604854f6d4ce0f2a4bc09d6c542b7841c99fb857)) - by @satya164

# [8.0.0-alpha.15](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@8.0.0-alpha.14...@react-navigation/native@8.0.0-alpha.15) (2026-03-14)

### Bug Fixes

* bump peer deps to match required versions ([44416b0](https://github.com/react-navigation/react-navigation/commit/44416b09bf59a3af06cb6eea9eff0db1caa63c0b)) - by @

# [8.0.0-alpha.14](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@8.0.0-alpha.13...@react-navigation/native@8.0.0-alpha.14) (2026-03-05)

### Bug Fixes

* support specifying only variant or weight for material symbol ([d0a6a52](https://github.com/react-navigation/react-navigation/commit/d0a6a527c501e89b48bc845f68fe729587e1e480)) - by @
* use double callback to ensure next frame for corner inset ([e4b95b2](https://github.com/react-navigation/react-navigation/commit/e4b95b2ad2b1b7300c097cd27439e45755b3bb61)) - by @

# [8.0.0-alpha.13](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@8.0.0-alpha.12...@react-navigation/native@8.0.0-alpha.13) (2026-03-03)

**Note:** Version bump only for package @react-navigation/native

# [8.0.0-alpha.12](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@8.0.0-alpha.11...@react-navigation/native@8.0.0-alpha.12) (2026-03-03)

### Bug Fixes

* use nested screen from params when creating path ([#13005](https://github.com/react-navigation/react-navigation/issues/13005)) ([af23b4c](https://github.com/react-navigation/react-navigation/commit/af23b4cf01fd21aca1dfba1c8fd2143e14bec46d)) - by @satya164

### Features

* add a component that uses `Activity` but keeps content visible ([#12980](https://github.com/react-navigation/react-navigation/issues/12980)) ([174cb5d](https://github.com/react-navigation/react-navigation/commit/174cb5d91733d8eaeecddb9776e10d72afa2f08e)) - by @satya164
* handle traffic lights on iOS with new `UNSTABLE_CornerInset` component ([#12978](https://github.com/react-navigation/react-navigation/issues/12978)) ([9dbcb9f](https://github.com/react-navigation/react-navigation/commit/9dbcb9faa02843853c52fc0e73ca1de5bef7a591)) - by @satya164

# [8.0.0-alpha.11](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@8.0.0-alpha.10...@react-navigation/native@8.0.0-alpha.11) (2026-02-12)

### Bug Fixes

* tweak theme colors to match iOS defaults ([311b962](https://github.com/react-navigation/react-navigation/commit/311b9622d2efdf7e5f816925d44504f562239e51)) - by @satya164

# [8.0.0-alpha.10](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@8.0.0-alpha.9...@react-navigation/native@8.0.0-alpha.10) (2026-02-05)

### Bug Fixes

* default to outlined if multiple material symbols are used ([d68e95c](https://github.com/react-navigation/react-navigation/commit/d68e95cb9eeab45910316ed89648e0f553f077d4)) - by @satya164
* fix material symbol not implementing the native interface ([8d81498](https://github.com/react-navigation/react-navigation/commit/8d814986505f5bcd275d2888f3082c3f63fbc627)) - by @satya164

# [8.0.0-alpha.9](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@8.0.0-alpha.8...@react-navigation/native@8.0.0-alpha.9) (2026-02-04)

### Bug Fixes

* add a workaround for false positive with multiple linking error ([be38f7c](https://github.com/react-navigation/react-navigation/commit/be38f7cfa4ccf955cefcf87e047f05d1ad8f31d6)) - by @satya164

### Features

* export MaterialLightTheme and MaterialDarkTheme ([bc0ec11](https://github.com/react-navigation/react-navigation/commit/bc0ec1156128aa876313b4889cd7293307ed065b)) - by @satya164

# [8.0.0-alpha.8](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@8.0.0-alpha.7...@react-navigation/native@8.0.0-alpha.8) (2026-02-02)

**Note:** Version bump only for package @react-navigation/native

# [8.0.0-alpha.7](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@8.0.0-alpha.6...@react-navigation/native@8.0.0-alpha.7) (2026-02-01)

### Bug Fixes

* don't ship build artifacts with npm package ([7af792a](https://github.com/react-navigation/react-navigation/commit/7af792afbfab6b4461cd9f9a8503341db4f2a071)) - by @

# [8.0.0-alpha.6](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@8.0.0-alpha.5...@react-navigation/native@8.0.0-alpha.6) (2026-02-01)

### Features

* show deep links in dev tools ([3b56546](https://github.com/react-navigation/react-navigation/commit/3b565466adcd0beebc5ae6dcefb821879d602e39)) - by @

# [8.0.0-alpha.5](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@8.0.0-alpha.4...@react-navigation/native@8.0.0-alpha.5) (2026-01-29)

### Bug Fixes

* fix material symbol not getting updated when name changes ([ea86b5c](https://github.com/react-navigation/react-navigation/commit/ea86b5cbae85f06c6475b620706ebe563932926b)) - by @

# [8.0.0-alpha.4](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@8.0.0-alpha.3...@react-navigation/native@8.0.0-alpha.4) (2026-01-29)

### Features

* add more customization options for SFSymbols ([c73751d](https://github.com/react-navigation/react-navigation/commit/c73751d7b29c618eeeebba869b2214ffe269350b)) - by @satya164
* add support for specifying material fonts ([#12947](https://github.com/react-navigation/react-navigation/issues/12947)) ([524065f](https://github.com/react-navigation/react-navigation/commit/524065ffa937fe88f82d04d432168eb1822e782c)) - by @satya164
* add support for variant and weight to material symbol ([1dcd6a5](https://github.com/react-navigation/react-navigation/commit/1dcd6a557181e72224594fd912b49902db5ff532)) - by @satya164

# [8.0.0-alpha.3](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@8.0.0-alpha.2...@react-navigation/native@8.0.0-alpha.3) (2026-01-22)

**Note:** Version bump only for package @react-navigation/native

# [8.0.0-alpha.2](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@8.0.0-alpha.1...@react-navigation/native@8.0.0-alpha.2) (2026-01-19)

**Note:** Version bump only for package @react-navigation/native

# [8.0.0-alpha.1](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@8.0.0-alpha.0...@react-navigation/native@8.0.0-alpha.1) (2026-01-19)

### Bug Fixes

* split useLinkBuilder to minimize re-renders ([4aae756](https://github.com/react-navigation/react-navigation/commit/4aae7563d9fb7d823416255c43b586258b34fe0e)), closes [#12903](https://github.com/react-navigation/react-navigation/issues/12903) - by @satya164

### Features

* add a ~meta property to navigation object ([#12931](https://github.com/react-navigation/react-navigation/issues/12931)) ([e570c72](https://github.com/react-navigation/react-navigation/commit/e570c72f119cd6506c6106e7eb1ebb9ad5d47a62)) - by @satya164
* add a SFSymbol component ([#12917](https://github.com/react-navigation/react-navigation/issues/12917)) ([b00a37d](https://github.com/react-navigation/react-navigation/commit/b00a37d5d8c3cf36729b724bc22384b023001082)) - by @satya164
* add support for material symbols ([#12926](https://github.com/react-navigation/react-navigation/issues/12926)) ([6ac58fc](https://github.com/react-navigation/react-navigation/commit/6ac58fcde756cf9a547a1604a6b7fa80efef4ad9)) - by @satya164
* default linking to auto for static config ([6a175f9](https://github.com/react-navigation/react-navigation/commit/6a175f974121c7b9714fd9aa6875715cf6435da6)) - by @satya164
* support sfSymbol icon in custom tabs ([2fe9f97](https://github.com/react-navigation/react-navigation/commit/2fe9f9741f1ba3c460bdca9e5d2e8568d374e75a)) - by @satya164

# [8.0.0-alpha.0](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@7.1.15...@react-navigation/native@8.0.0-alpha.0) (2025-12-19)

### Bug Fixes

* dispatch action for deep link even if route doesn't exist ([6f1adf7](https://github.com/react-navigation/react-navigation/commit/6f1adf7cfe25f8ed80606f39494cc8fd58f598c7)) - by @satya164
* don't extends RootParamList in Link to allow overrides ([d928289](https://github.com/react-navigation/react-navigation/commit/d9282892dbfe9c1ac2d3616adea0d2ed55176434)) - by @satya164
* export useRoutePath to match docs - fixes [#12776](https://github.com/react-navigation/react-navigation/issues/12776) ([#12777](https://github.com/react-navigation/react-navigation/issues/12777)) ([1c31f4f](https://github.com/react-navigation/react-navigation/commit/1c31f4f5225dbf878dd9a28b715b19f8c1e990ef)) - by @kevindice
* normalize parsed path to always include leading slash ([184e513](https://github.com/react-navigation/react-navigation/commit/184e513b7bbf403954857df014ca5e358dea91a8)) - by @satya164
* remove unused onUnhandledLinking ([57949c5](https://github.com/react-navigation/react-navigation/commit/57949c510fe9586a421be91546ede17bce2f33e7)) - by @satya164
* replace `pointerEvents` props with styles ([#12693](https://github.com/react-navigation/react-navigation/issues/12693)) ([987aed6](https://github.com/react-navigation/react-navigation/commit/987aed623ad7eaf120d3af76ca2e05b2a3c7f103)), closes [#12441](https://github.com/react-navigation/react-navigation/issues/12441) - by @hassankhan

### Code Refactoring

* drop deprecated APIs and fallbacks for older versions of packages ([cf60189](https://github.com/react-navigation/react-navigation/commit/cf601898adf7ad18b3e4b298a82e04bfb170f01b)) - by @satya164
* get parent navigation by route name with getParent ([#12822](https://github.com/react-navigation/react-navigation/issues/12822)) ([2877968](https://github.com/react-navigation/react-navigation/commit/2877968680e14a8d4698c4762996fff6c086f793)) - by @satya164
* rework how root types are specified ([7d63782](https://github.com/react-navigation/react-navigation/commit/7d63782b7ed90e5c1504325c51d1245e90817506)) - by @satya164

### Features

* add a persitor prop to persist and restore state ([#12842](https://github.com/react-navigation/react-navigation/issues/12842)) ([597a3c6](https://github.com/react-navigation/react-navigation/commit/597a3c66d4dde72da80b4674cfee9bd3c896c87c)) - by @satya164
* default linking prefixes to [*] ([31c7dbc](https://github.com/react-navigation/react-navigation/commit/31c7dbcec281d82bac9556a404692ee95299459f)) - by @satya164
* detect href to use if only action is specified on link ([a1d19c5](https://github.com/react-navigation/react-navigation/commit/a1d19c5ca89bbfe7102e432c6edaa37d0a149d99)) - by @satya164
* implement route.history & PUSH_PARAMS ([#12751](https://github.com/react-navigation/react-navigation/issues/12751)) ([be3dee3](https://github.com/react-navigation/react-navigation/commit/be3dee3676cd797a33f7283a9d24b773484ed5d7)) - by @satya164
* rework header design to resemble latest iOS ([#12873](https://github.com/react-navigation/react-navigation/issues/12873)) ([260b604](https://github.com/react-navigation/react-navigation/commit/260b604ba4b96c35826b2a326a9137363b8de0fd)) - by @satya164
* support ColorValue instead of string for colors in theme ([#12711](https://github.com/react-navigation/react-navigation/issues/12711)) ([cfe746b](https://github.com/react-navigation/react-navigation/commit/cfe746be6d671da7f4fe785d5bd6142fc8152e14)) - by @satya164
* support hrefs with prefixes in useLinkBuilder ([3437dda](https://github.com/react-navigation/react-navigation/commit/3437dda3d028ef0ea9e6b52fd865680383fa4e20)) - by @satya164
* support wildcard prefix for linking ([865dbbd](https://github.com/react-navigation/react-navigation/commit/865dbbdb1b20417e407da68cb6b091bc11c03593)) - by @satya164

### BREAKING CHANGES

* The types previously specified with `RootParamList`
using global augmentation will stop working.
* Navigators don't accept an ID anymore, and `getParent`
accepts only route names. Any code using navigator IDs needs to be
refactored.
* the minimum required version for `react-native-web` is now `~0.21.0`

**Motivation**

By replacing usages of `pointerEvents` to use styles instead of props,
we won't get an annoying warning in the logs.

The underlying issue in React Native Web which prevented children of a
`pointer-events: box-none` element from receiving pointer events is
resolved by https://github.com/necolas/react-native-web/pull/2789.

A follow-up fix to React Native Testing Library was also required, PR
here
https://github.com/callstack/react-native-testing-library/pull/1799.
* This bumps the minimum required versions of various peer deps

## [7.1.15](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@7.1.14...@react-navigation/native@7.1.15) (2025-07-25)

**Note:** Version bump only for package @react-navigation/native

## [7.1.14](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@7.1.13...@react-navigation/native@7.1.14) (2025-06-21)

**Note:** Version bump only for package @react-navigation/native

## [7.1.13](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@7.1.12...@react-navigation/native@7.1.13) (2025-06-19)

**Note:** Version bump only for package @react-navigation/native

## [7.1.12](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@7.1.11...@react-navigation/native@7.1.12) (2025-06-18)

**Note:** Version bump only for package @react-navigation/native

## [7.1.11](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@7.1.10...@react-navigation/native@7.1.11) (2025-06-14)

**Note:** Version bump only for package @react-navigation/native

## [7.1.10](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@7.1.9...@react-navigation/native@7.1.10) (2025-05-30)

**Note:** Version bump only for package @react-navigation/native

## [7.1.9](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@7.1.8...@react-navigation/native@7.1.9) (2025-05-11)

**Note:** Version bump only for package @react-navigation/native

## [7.1.8](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@7.1.7...@react-navigation/native@7.1.8) (2025-05-04)

### Bug Fixes

* fix peer dep versions. closes [#12580](https://github.com/react-navigation/react-navigation/issues/12580) ([6fc3dd6](https://github.com/react-navigation/react-navigation/commit/6fc3dd677aecdcf8696fe723e17b9c028de7ad85)) - by @satya164

## [7.1.7](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@7.1.6...@react-navigation/native@7.1.7) (2025-05-02)

### Bug Fixes

* fix issues with browser history ([#12553](https://github.com/react-navigation/react-navigation/issues/12553)) ([7d01b03](https://github.com/react-navigation/react-navigation/commit/7d01b032af05290492869cb15632857d8cb92cc6)) - by @adamgrzybowski
* use aria props instead of accessibilityX ([#11848](https://github.com/react-navigation/react-navigation/issues/11848)) ([347ca97](https://github.com/react-navigation/react-navigation/commit/347ca975406e84a5e7452679b1dde7b9ecca1a22)) - by @satya164

## [7.1.6](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@7.1.5...@react-navigation/native@7.1.6) (2025-04-08)

### Bug Fixes

* add types field back to support legacy moduleResolution ([6c021d4](https://github.com/react-navigation/react-navigation/commit/6c021d442ede3a231e32486b2c391c2e850bf76e)), closes [#12534](https://github.com/react-navigation/react-navigation/issues/12534) - by @

## [7.1.5](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@7.1.4...@react-navigation/native@7.1.5) (2025-04-04)

### Bug Fixes

* drop commonjs module to avoid dual package hazard ([f0fbcc5](https://github.com/react-navigation/react-navigation/commit/f0fbcc5515e73b454f607bd95bba40a48e852d0f)) - by @satya164

## [7.1.4](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@7.1.3...@react-navigation/native@7.1.4) (2025-04-03)

**Note:** Version bump only for package @react-navigation/native

## [7.1.3](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@7.1.2...@react-navigation/native@7.1.3) (2025-04-02)

### Bug Fixes

* make buildHref work inside route context ([a52efa1](https://github.com/react-navigation/react-navigation/commit/a52efa1334b8f1f2efe89def964f432895dadc6d)) - by @

## [7.1.2](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@7.1.1...@react-navigation/native@7.1.2) (2025-04-02)

### Bug Fixes

* make buildHref work inside screens of a navigator ([18387b8](https://github.com/react-navigation/react-navigation/commit/18387b87a1aeea67945e0387ac068a2e0cabe592)) - by @
* revert always create link regardless of linking enabled ([400f0d8](https://github.com/react-navigation/react-navigation/commit/400f0d816fcc93b578e2dad6e0d9e7a1952d8045)) - by @

## [7.1.1](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@7.1.0...@react-navigation/native@7.1.1) (2025-04-02)

### Bug Fixes

* fix buildHref returning incorrect path ([60b0d75](https://github.com/react-navigation/react-navigation/commit/60b0d75f6a6ebb67d7fdbe6bfb295285fb1b7b3d)) - by @

# [7.1.0](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@7.0.19...@react-navigation/native@7.1.0) (2025-04-01)

### Bug Fixes

* always create link regardless of linking enabled status ([d242d73](https://github.com/react-navigation/react-navigation/commit/d242d731bfcc1f3951d920f1dc30502409a62e4c)) - by @
* handle undefined event in useLinkProps ([2ede378](https://github.com/react-navigation/react-navigation/commit/2ede378bff1bba947202697cbe0f796fbf76e0e6)), closes [#12526](https://github.com/react-navigation/react-navigation/issues/12526) - by @satya164

### Features

* add a useRoutePath hook ([61e3561](https://github.com/react-navigation/react-navigation/commit/61e356100678f43874fb11e64de11c0da22c4695)) - by @
* add an API to get a minimal state to build a path ([1320931](https://github.com/react-navigation/react-navigation/commit/1320931d3cd02c8bfe2a9493b4ec18c870be4f22)) - by @

## [7.0.19](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@7.0.18...@react-navigation/native@7.0.19) (2025-03-25)

**Note:** Version bump only for package @react-navigation/native

## [7.0.18](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@7.0.17...@react-navigation/native@7.0.18) (2025-03-22)

### Bug Fixes

* fix JSX and useScrollToTop types for React 19 compatibility ([#12501](https://github.com/react-navigation/react-navigation/issues/12501)) ([4a7dfe1](https://github.com/react-navigation/react-navigation/commit/4a7dfe1f9b6dac66ea0651bf69dc9f5835dcd838)), closes [#12468](https://github.com/react-navigation/react-navigation/issues/12468) - by @teaualune

## [7.0.17](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@7.0.16...@react-navigation/native@7.0.17) (2025-03-19)

### Bug Fixes

* revert types for screen & params pair ([154b90c](https://github.com/react-navigation/react-navigation/commit/154b90cd86d4231b6f1d68738f22541c18d5f9df)), closes [/github.com/react-navigation/react-navigation/commit/a528b9b407dbaeaac0caae8edcb5b3c6840144fa#diff-9c2709d8522a6b9ec9697dd54c966da28deee393cc5effe69b47fdf93a2dbc5](https://github.com//github.com/react-navigation/react-navigation/commit/a528b9b407dbaeaac0caae8edcb5b3c6840144fa/issues/diff-9c2709d8522a6b9ec9697dd54c966da28deee393cc5effe69b47fdf93a2dbc5) [#12372](https://github.com/react-navigation/react-navigation/issues/12372) - by @satya164

## [7.0.16](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@7.0.15...@react-navigation/native@7.0.16) (2025-03-19)

**Note:** Version bump only for package @react-navigation/native

## [7.0.15](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@7.0.14...@react-navigation/native@7.0.15) (2025-03-02)

### Bug Fixes

* make locale available in container fallback ([bddcc44](https://github.com/react-navigation/react-navigation/commit/bddcc44ab0e0ad5630f7ee0feb69496412a00217)) - by @satya164
* pop for deep links to screens containing navigators ([05d2d97](https://github.com/react-navigation/react-navigation/commit/05d2d97157ac1abf17957ee402634aa651b053ba)) - by @satya164

## [7.0.14](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@7.0.13...@react-navigation/native@7.0.14) (2024-12-12)

### Bug Fixes

* correctly extract path from url with multiple `?` characters ([#12334](https://github.com/react-navigation/react-navigation/issues/12334)) ([234d07d](https://github.com/react-navigation/react-navigation/commit/234d07d37066d831be0f356c8766b03ec094a90f)) - by @andrejpavlovic
* nanoid vulberable version ([#12328](https://github.com/react-navigation/react-navigation/issues/12328)) ([2a745c8](https://github.com/react-navigation/react-navigation/commit/2a745c8c598f95fcec5bbf5442045478d4046663)) - by @khushilms

## [7.0.13](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@7.0.12...@react-navigation/native@7.0.13) (2024-12-02)

**Note:** Version bump only for package @react-navigation/native

## [7.0.12](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@7.0.11...@react-navigation/native@7.0.12) (2024-12-01)

**Note:** Version bump only for package @react-navigation/native

## [7.0.11](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@7.0.10...@react-navigation/native@7.0.11) (2024-12-01)

**Note:** Version bump only for package @react-navigation/native

## [7.0.10](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@7.0.9...@react-navigation/native@7.0.10) (2024-12-01)

**Note:** Version bump only for package @react-navigation/native

## [7.0.9](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@7.0.8...@react-navigation/native@7.0.9) (2024-11-28)

**Note:** Version bump only for package @react-navigation/native

## [7.0.8](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@7.0.7...@react-navigation/native@7.0.8) (2024-11-27)

### Bug Fixes

* fix linking.enable: auto not working with only groups ([1129071](https://github.com/react-navigation/react-navigation/commit/1129071c6f406d89138dff6154335f18bac8b6d7)) - by @satya164

## [7.0.7](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@7.0.6...@react-navigation/native@7.0.7) (2024-11-26)

**Note:** Version bump only for package @react-navigation/native

## [7.0.6](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@7.0.5...@react-navigation/native@7.0.6) (2024-11-25)

**Note:** Version bump only for package @react-navigation/native

## [7.0.5](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@7.0.4...@react-navigation/native@7.0.5) (2024-11-25)

**Note:** Version bump only for package @react-navigation/native

## [7.0.4](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@7.0.3...@react-navigation/native@7.0.4) (2024-11-22)

**Note:** Version bump only for package @react-navigation/native

## [7.0.3](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@7.0.2...@react-navigation/native@7.0.3) (2024-11-15)

**Note:** Version bump only for package @react-navigation/native

## [7.0.2](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@7.0.1...@react-navigation/native@7.0.2) (2024-11-14)

**Note:** Version bump only for package @react-navigation/native

## [7.0.1](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@7.0.0...@react-navigation/native@7.0.1) (2024-11-13)

**Note:** Version bump only for package @react-navigation/native

# [7.0.0](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@7.0.0-rc.21...@react-navigation/native@7.0.0) (2024-11-06)

**Note:** Version bump only for package @react-navigation/native

# [7.0.0-rc.21](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@7.0.0-rc.20...@react-navigation/native@7.0.0-rc.21) (2024-10-24)

### Bug Fixes

* use * for react-native peer dep to support pre-release versions ([07267e5](https://github.com/react-navigation/react-navigation/commit/07267e54be752f600f808ec2898e5d76a1bc1d43)) - by @satya164

# [7.0.0-rc.20](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@7.0.0-rc.19...@react-navigation/native@7.0.0-rc.20) (2024-10-11)

### Bug Fixes

* fix type error when using useScrollToTop with FlatList ([#12140](https://github.com/react-navigation/react-navigation/issues/12140)) ([a1f947a](https://github.com/react-navigation/react-navigation/commit/a1f947a44f16a8d846c31d76efb0485780bd8de3)), closes [#12139](https://github.com/react-navigation/react-navigation/issues/12139) - by @itsramiel

### Features

* export LocaleDirContext and UNSTABLE_UnhandledLinkingContext ([#12145](https://github.com/react-navigation/react-navigation/issues/12145)) ([4caf3cb](https://github.com/react-navigation/react-navigation/commit/4caf3cb849a8708a36d0dbf22dac432d2ca780be)) - by @marklawlor

# [7.0.0-rc.19](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@7.0.0-rc.18...@react-navigation/native@7.0.0-rc.19) (2024-09-08)

**Note:** Version bump only for package @react-navigation/native

# [7.0.0-rc.18](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@7.0.0-rc.17...@react-navigation/native@7.0.0-rc.18) (2024-08-07)

### Bug Fixes

* improve how navigate and other methods are typed ([#12093](https://github.com/react-navigation/react-navigation/issues/12093)) ([a528b9b](https://github.com/react-navigation/react-navigation/commit/a528b9b407dbaeaac0caae8edcb5b3c6840144fa)) - by @satya164

# [7.0.0-rc.17](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@7.0.0-rc.16...@react-navigation/native@7.0.0-rc.17) (2024-08-05)

**Note:** Version bump only for package @react-navigation/native

# [7.0.0-rc.16](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@7.0.0-rc.15...@react-navigation/native@7.0.0-rc.16) (2024-08-02)

### Bug Fixes

* add missing useLinkTo export ([#12081](https://github.com/react-navigation/react-navigation/issues/12081)) ([17e2777](https://github.com/react-navigation/react-navigation/commit/17e277794c8364eb3c262a824156a9753a4a6457)) - by @export-mike

# [7.0.0-rc.15](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@7.0.0-rc.14...@react-navigation/native@7.0.0-rc.15) (2024-08-01)

**Note:** Version bump only for package @react-navigation/native

# [7.0.0-rc.14](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@7.0.0-rc.13...@react-navigation/native@7.0.0-rc.14) (2024-07-19)

### Bug Fixes

* support theming in NavigationContainer fallback ([71e02f5](https://github.com/react-navigation/react-navigation/commit/71e02f52a7945c8ac6b77da67352e227367663d4)) - by @satya164

# [7.0.0-rc.13](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@7.0.0-rc.12...@react-navigation/native@7.0.0-rc.13) (2024-07-12)

**Note:** Version bump only for package @react-navigation/native

# [7.0.0-rc.12](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@7.0.0-rc.11...@react-navigation/native@7.0.0-rc.12) (2024-07-11)

### Bug Fixes

* upgrade react-native-builder-bob ([1575287](https://github.com/react-navigation/react-navigation/commit/1575287d40fadb97f33eb19c2914d8be3066b47a)) - by @

# [7.0.0-rc.11](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@7.0.0-rc.10...@react-navigation/native@7.0.0-rc.11) (2024-07-11)

**Note:** Version bump only for package @react-navigation/native

# [7.0.0-rc.10](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@7.0.0-rc.9...@react-navigation/native@7.0.0-rc.10) (2024-07-10)

### Bug Fixes

* bump use-latest-callback to fix require ([40ddae9](https://github.com/react-navigation/react-navigation/commit/40ddae95fbbf84ff47f3447eef50ed9ddb66cab8)) - by @satya164

# [7.0.0-rc.9](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@7.0.0-rc.8...@react-navigation/native@7.0.0-rc.9) (2024-07-08)

**Note:** Version bump only for package @react-navigation/native

# [7.0.0-rc.8](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@7.0.0-rc.7...@react-navigation/native@7.0.0-rc.8) (2024-07-07)

### Bug Fixes

* upgrade use-latest-callback for esm compat ([187d41b](https://github.com/react-navigation/react-navigation/commit/187d41b3a139fe2a075a7809c0c4088cbd2fafdb)) - by @satya164

# [7.0.0-rc.7](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@7.0.0-rc.6...@react-navigation/native@7.0.0-rc.7) (2024-07-04)

### Bug Fixes

* fix published files ([829caa0](https://github.com/react-navigation/react-navigation/commit/829caa019e125811eea5213fd380e8e1bdbe7030)) - by @

# [7.0.0-rc.6](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@7.0.0-rc.5...@react-navigation/native@7.0.0-rc.6) (2024-07-04)

**Note:** Version bump only for package @react-navigation/native

# [7.0.0-rc.5](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@7.0.0-rc.4...@react-navigation/native@7.0.0-rc.5) (2024-07-04)

### Features

* add package.json exports field ([1435cfe](https://github.com/react-navigation/react-navigation/commit/1435cfe3300767c221ebd4613479ad662d61efee)) - by @

# [7.0.0-rc.4](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@7.0.0-rc.3...@react-navigation/native@7.0.0-rc.4) (2024-07-01)

### Bug Fixes

* stop using react-native field in package.json ([efc33cb](https://github.com/react-navigation/react-navigation/commit/efc33cb0c4830a84ceae034dc1278c54f1faf32d)) - by @

# [7.0.0-rc.3](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@7.0.0-rc.2...@react-navigation/native@7.0.0-rc.3) (2024-06-29)

**Note:** Version bump only for package @react-navigation/native

# [7.0.0-rc.2](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@7.0.0-rc.1...@react-navigation/native@7.0.0-rc.2) (2024-06-28)

### Bug Fixes

* fix types for Link & Button components ([bc9d628](https://github.com/react-navigation/react-navigation/commit/bc9d628efab9ab9986dc38a0ba2868d0fbe64b49)) - by @

# [7.0.0-rc.1](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@7.0.0-rc.0...@react-navigation/native@7.0.0-rc.1) (2024-06-28)

**Note:** Version bump only for package @react-navigation/native

# [7.0.0-rc.0](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@7.0.0-alpha.18...@react-navigation/native@7.0.0-rc.0) (2024-06-27)

### Bug Fixes

* remove global in favor of globalThis for better compatibility ([#11976](https://github.com/react-navigation/react-navigation/issues/11976)) ([f497491](https://github.com/react-navigation/react-navigation/commit/f4974919242e7531ddd16da7b6bbf5e9ecfddc4c)) - by @natew

# [7.0.0-alpha.18](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@7.0.0-alpha.17...@react-navigation/native@7.0.0-alpha.18) (2024-03-22)

### Bug Fixes

* accept partial linking.config for static navigation ([3825046](https://github.com/react-navigation/react-navigation/commit/3825046a2320b721b7458dcc5441807bf57ea091)) - by @satya164

### Features

* add automatic home screen detection for auto linking ([b0bec6f](https://github.com/react-navigation/react-navigation/commit/b0bec6fb3eda83f145d123f02fb2096fa2300658)) - by @satya164

# [7.0.0-alpha.17](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@7.0.0-alpha.16...@react-navigation/native@7.0.0-alpha.17) (2024-03-22)

### Features

* add a way to automatically generate linking config ([d090836](https://github.com/react-navigation/react-navigation/commit/d090836f34bee659f4ea08176d6840703ef7247f)) - by @satya164
* automatically enable linking if any config is specified ([c91d247](https://github.com/react-navigation/react-navigation/commit/c91d247e62d8b30d8f55abff784df81616e70580)) - by @satya164

# [7.0.0-alpha.16](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@7.0.0-alpha.15...@react-navigation/native@7.0.0-alpha.16) (2024-03-20)

### Features

* add getStateForRouteNamesChange to all navigators and mark it as unstable ([4edbb07](https://github.com/react-navigation/react-navigation/commit/4edbb071163742b60499178271fd3e3e92fb4002)) - by @satya164

# [7.0.0-alpha.15](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@7.0.0-alpha.14...@react-navigation/native@7.0.0-alpha.15) (2024-03-14)

### Features

* automatically infer types for navigation in options, listeners etc. ([#11883](https://github.com/react-navigation/react-navigation/issues/11883)) ([c54baf1](https://github.com/react-navigation/react-navigation/commit/c54baf14640e567be10cb8a5f68e5cbf0b35f120)) - by @satya164

# [7.0.0-alpha.14](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@7.0.0-alpha.13...@react-navigation/native@7.0.0-alpha.14) (2024-03-10)

**Note:** Version bump only for package @react-navigation/native

# [7.0.0-alpha.13](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@7.0.0-alpha.12...@react-navigation/native@7.0.0-alpha.13) (2024-03-09)

**Note:** Version bump only for package @react-navigation/native

# [7.0.0-alpha.12](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@7.0.0-alpha.11...@react-navigation/native@7.0.0-alpha.12) (2024-03-08)

### Bug Fixes

* preserve # in the URL if the screen hasn't changed ([#11876](https://github.com/react-navigation/react-navigation/issues/11876)) ([66cc899](https://github.com/react-navigation/react-navigation/commit/66cc899e2d9264903ed8800980711c619bb3b499)) - by @groot007

# [7.0.0-alpha.11](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@7.0.0-alpha.10...@react-navigation/native@7.0.0-alpha.11) (2024-03-04)

### Bug Fixes

* fix forwarding ref for static navigation ([83921e9](https://github.com/react-navigation/react-navigation/commit/83921e9edfc03d034567456b98fe856f0148f4f4)) - by @satya164

# [7.0.0-alpha.10](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@7.0.0-alpha.9...@react-navigation/native@7.0.0-alpha.10) (2024-02-24)

### Bug Fixes

* fix peer dependency versions ([4b93b63](https://github.com/react-navigation/react-navigation/commit/4b93b6335ce180fe879f9fbe8f2400426b5484fb)) - by @

# [7.0.0-alpha.9](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@7.0.0-alpha.8...@react-navigation/native@7.0.0-alpha.9) (2024-02-23)

### Bug Fixes

* browser navigating out after using back feature and going home ([#11833](https://github.com/react-navigation/react-navigation/issues/11833)) ([8745ea5](https://github.com/react-navigation/react-navigation/commit/8745ea55dc687a88f741d7f51ea911b891cfd083)), closes [#11832](https://github.com/react-navigation/react-navigation/issues/11832) - by @SlickDomique
* type errors when getState used outside of a screen ([#11827](https://github.com/react-navigation/react-navigation/issues/11827)) ([b3512a5](https://github.com/react-navigation/react-navigation/commit/b3512a5aa7fdcdac0ea3f23acda33b0cbce270e1)), closes [#11701](https://github.com/react-navigation/react-navigation/issues/11701) - by @MrRefactor

# [7.0.0-alpha.8](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@7.0.0-alpha.7...@react-navigation/native@7.0.0-alpha.8) (2024-02-23)

### Bug Fixes

* forward ref for static navigation ([f6b99b1](https://github.com/react-navigation/react-navigation/commit/f6b99b168dc6bdff86455b7fd98aa6b19aa1af6a)) - by @satya164

# [7.0.0-alpha.7](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@7.0.0-alpha.6...@react-navigation/native@7.0.0-alpha.7) (2024-01-17)

### Bug Fixes

* fix import for LinkingOptions ([9986736](https://github.com/react-navigation/react-navigation/commit/99867368c36f187a760c00dddb6382e047bf0eed)) - by @satya164

### Features

* move theming to core and pass theme to options ([#11707](https://github.com/react-navigation/react-navigation/issues/11707)) ([8e7ac4f](https://github.com/react-navigation/react-navigation/commit/8e7ac4f18545887b905f921df469dbf69d7951c7)) - by @satya164

# [7.0.0-alpha.6](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@7.0.0-alpha.5...@react-navigation/native@7.0.0-alpha.6) (2023-11-17)

**Note:** Version bump only for package @react-navigation/native

# [7.0.0-alpha.5](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@7.0.0-alpha.4...@react-navigation/native@7.0.0-alpha.5) (2023-11-12)

### Bug Fixes

* cannot resolve use-latest-callback ([#11696](https://github.com/react-navigation/react-navigation/issues/11696)) ([361bc6a](https://github.com/react-navigation/react-navigation/commit/361bc6a3840b37ae082a70e4ff6315280814c7a1)) - by @jkaveri

### Features

* add `useUnhandledLinking` for handling deep links behind auth etc. ([#11602](https://github.com/react-navigation/react-navigation/issues/11602)) ([688c43a](https://github.com/react-navigation/react-navigation/commit/688c43af4b27c90d1a99876d6daebbbf69820f56)), closes [#10939](https://github.com/react-navigation/react-navigation/issues/10939) - by @osdnk
* add a button element to elements package  ([#11669](https://github.com/react-navigation/react-navigation/issues/11669)) ([25a85c9](https://github.com/react-navigation/react-navigation/commit/25a85c90384ddfb6db946e791c01d8e033e04aa6)) - by @satya164
* add API for unhandled linking ([#11672](https://github.com/react-navigation/react-navigation/issues/11672)) ([5758b26](https://github.com/react-navigation/react-navigation/commit/5758b2615e70ce4943b23ead0227507c63b11c7c)) - by @osdnk

# [7.0.0-alpha.4](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@7.0.0-alpha.3...@react-navigation/native@7.0.0-alpha.4) (2023-09-25)

### Bug Fixes

* don't use .web extensions ([8dfd9bc](https://github.com/react-navigation/react-navigation/commit/8dfd9bc8efb4e89c7e7bbe9727911cdf148ffa05)) - by @satya164

# [7.0.0-alpha.3](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@7.0.0-alpha.2...@react-navigation/native@7.0.0-alpha.3) (2023-09-07)

### Bug Fixes

* Allow to use `PlatformColor` in the theme ([#11570](https://github.com/react-navigation/react-navigation/issues/11570)) ([64734e7](https://github.com/react-navigation/react-navigation/commit/64734e7bc0d7f203d8e5db6abcc9a88157a5f16c)) - by @retyui
* incorrect url parsing (isssue: [#10924](https://github.com/react-navigation/react-navigation/issues/10924)) ([#11528](https://github.com/react-navigation/react-navigation/issues/11528)) ([fab2cc6](https://github.com/react-navigation/react-navigation/commit/fab2cc6fb03858020808bcb49ede86e0701679e1)) - by @retyui
* prevent back handler usage on web ([#11458](https://github.com/react-navigation/react-navigation/issues/11458)) ([486ee81](https://github.com/react-navigation/react-navigation/commit/486ee81cac4606949199b91267f7b5a2663a31ec)) - by @EvanBacon
* replace series function used to queue async callbacks ([#11485](https://github.com/react-navigation/react-navigation/issues/11485)) ([d8dc693](https://github.com/react-navigation/react-navigation/commit/d8dc6934e3aa2099b34b5bf2801c57780e48fc18)) - by @karlsander

* feat!: add a direction prop to NavigationContainer to specify rtl (#11393) ([8309636](https://github.com/react-navigation/react-navigation/commit/830963653fb5a489d02f1503222629373319b39e)), closes [#11393](https://github.com/react-navigation/react-navigation/issues/11393) - by @satya164

### BREAKING CHANGES

* Previously the navigators tried to detect RTL automatically and adjust the UI. However this is problematic since we cannot detect RTL in all cases (e.g. on Web).

This adds an optional `direction` prop to `NavigationContainer` instead so that user can specify when React Navigation's UI needs to be adjusted for RTL. It defaults to the value from `I18nManager` on native platforms, however it needs to be explicitly passed for Web.

# [7.0.0-alpha.2](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@7.0.0-alpha.1...@react-navigation/native@7.0.0-alpha.2) (2023-06-22)

### Features

* support a top-level path configuration in linking config ([1d0297e](https://github.com/react-navigation/react-navigation/commit/1d0297ed17788c01d7b901ad04b63d3f37f47266)) - by @satya164

# [7.0.0-alpha.1](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@7.0.0-alpha.0...@react-navigation/native@7.0.0-alpha.1) (2023-03-01)

### Bug Fixes

* fix paths in sourcemap files ([368e069](https://github.com/react-navigation/react-navigation/commit/368e0691b9fb07d4b1cbe71cfe4c2f40512f93ad)) - by @satya164

### Features

* add ability to customize the fonts with the theme ([#11243](https://github.com/react-navigation/react-navigation/issues/11243)) ([1cd6836](https://github.com/react-navigation/react-navigation/commit/1cd6836f1d10bcdf7f96d9e4b9f7de0ddea9391f)) - by @satya164

# [7.0.0-alpha.0](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@6.0.14...@react-navigation/native@7.0.0-alpha.0) (2023-02-17)

### Bug Fixes

* add `ScrollView` type to 'getScrollResponder' ([#11112](https://github.com/react-navigation/react-navigation/issues/11112)) ([f4324cd](https://github.com/react-navigation/react-navigation/commit/f4324cdbb50218bed30abf673f5070e20e2d7db8)) - by @ken0nek
* don't modify browser history on re-render ([ab66777](https://github.com/react-navigation/react-navigation/commit/ab66777c092fae3d28c9c8381aeb5b92945ca256)) - by @satya164
* keep hash/fragment section un URLs on web ([#11078](https://github.com/react-navigation/react-navigation/issues/11078)) ([a30daa0](https://github.com/react-navigation/react-navigation/commit/a30daa07fb667389420d78590757914487e32c19)) - by @nikgraf

* refactor!: improve the API for Link component ([7f35837](https://github.com/react-navigation/react-navigation/commit/7f3583793ad17475531e155f1f433ffa16547015)) - by @satya164
* fix!: align onReady callback and navigationRef.isReady ([1959baa](https://github.com/react-navigation/react-navigation/commit/1959baa97c101712db84905827f13a8a78a42ca7)) - by @satya164

### Features

* make useScrollToTop work when nesting multiple tab navigators ([#11063](https://github.com/react-navigation/react-navigation/issues/11063)) ([dce463a](https://github.com/react-navigation/react-navigation/commit/dce463a0e39b21509670b5c1d0cab933aa9e4962)), closes [/github.com/react-navigation/react-navigation/pull/9434#issuecomment-1328345015](https://github.com//github.com/react-navigation/react-navigation/pull/9434/issues/issuecomment-1328345015) - by @anthonyguay
* support statically confguring navigation tree ([#11144](https://github.com/react-navigation/react-navigation/issues/11144)) ([4cc322e](https://github.com/react-navigation/react-navigation/commit/4cc322e08b3d6fe089710c9c6869bbdc183c2bd6)) - by @satya164

### BREAKING CHANGES

* Initially the `Link` component was designed to work with path strings via the `to` prop. But it has few issues:

- The path strings are not type-safe, making it easy to cause typos and bugs after
refactor
- The API made navigating via screen name more incovenient, even if that's the preferred approach

This revamps the API of the `Link` component to make it easier to use. Instead of `to` prop, it now accepts `screen` and `params` props, as well as an optional `href` prop to
use instead of the generated path.

e.g.:

```js
<Link screen="Details" params={{ foo: 42 }}>Go to Details</Link>
```

This also drops the `useLinkTo` hook and consolidates into the `useLinkTools` hook - which lets us build a `href` for a screen or action for a path.
* Previously, the `onReady` prop and `navigationRef.isReady()` work slightly
differently. The
`onReady` callback fired when `NavigationContainer` finishes mounting and deep links is resolved.
The `navigationRef.isReady()` method additionally checks if there are any navigators rendered - which may not be `true` if the user is rendering their navigators conditionally inside a
`NavigationContainer`.

This changes `onReady` to work similar to `navigationRef.isReady()`. The `onReady` callback will now fire only when there are navigators rendered - reflecting the value of
`navigationRef.isReady()`.

## [6.0.14](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@6.0.13...@react-navigation/native@6.0.14) (2022-11-21)

### Bug Fixes

* add accessibility props to NativeStack screens ([#11022](https://github.com/react-navigation/react-navigation/issues/11022)) ([3ab05af](https://github.com/react-navigation/react-navigation/commit/3ab05afeb6412b8e5566270442ac14a463136620))

## [6.0.13](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@6.0.11...@react-navigation/native@6.0.13) (2022-09-16)

### Bug Fixes

* handle path with empty string properly for linking ([#10708](https://github.com/react-navigation/react-navigation/issues/10708)) ([e8c374e](https://github.com/react-navigation/react-navigation/commit/e8c374e0643a1521566c654e0052b53f2fd0667a))

## [6.0.12](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@6.0.11...@react-navigation/native@6.0.12) (2022-08-24)

### Bug Fixes

* handle path with empty string properly for linking ([#10708](https://github.com/react-navigation/react-navigation/issues/10708)) ([e8c374e](https://github.com/react-navigation/react-navigation/commit/e8c374e0643a1521566c654e0052b53f2fd0667a))

## [6.0.11](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@6.0.10...@react-navigation/native@6.0.11) (2022-07-05)

### Bug Fixes

* ensure same @types/react version in repo ([#10663](https://github.com/react-navigation/react-navigation/issues/10663)) ([e662465](https://github.com/react-navigation/react-navigation/commit/e6624653fbbd931158dbebd17142abf9637205b6)), closes [#10655](https://github.com/react-navigation/react-navigation/issues/10655)
* expose `LinkingContext` ([#10604](https://github.com/react-navigation/react-navigation/issues/10604)) ([ac24e61](https://github.com/react-navigation/react-navigation/commit/ac24e617af10c48b161d1aaa7dfc8c1c1218a3cd))
* prevent `history.go()` navigation outside bounds ([#10601](https://github.com/react-navigation/react-navigation/issues/10601)) ([ff8d8a3](https://github.com/react-navigation/react-navigation/commit/ff8d8a31d83f76129be5a8ee0a95ef2919eb1240)), closes [#10481](https://github.com/react-navigation/react-navigation/issues/10481)

## [6.0.10](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@6.0.9...@react-navigation/native@6.0.10) (2022-04-01)

**Note:** Version bump only for package @react-navigation/native

## [6.0.9](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@6.0.8...@react-navigation/native@6.0.9) (2022-04-01)

**Note:** Version bump only for package @react-navigation/native

## [6.0.8](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@6.0.7...@react-navigation/native@6.0.8) (2022-02-02)

### Bug Fixes

* broken history items index when items reset ([#10312](https://github.com/react-navigation/react-navigation/issues/10312)) ([16f3462](https://github.com/react-navigation/react-navigation/commit/16f3462fb258e7e1264d3eb3f4f6c3a93381e01e))

## [6.0.7](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@6.0.6...@react-navigation/native@6.0.7) (2022-01-29)

### Bug Fixes

* fix crash in useLinking on Web ([#10262](https://github.com/react-navigation/react-navigation/issues/10262)) ([e612a4c](https://github.com/react-navigation/react-navigation/commit/e612a4c837f73dc5830b0ff9e7e24e1e06d2451c)), closes [/github.com/react-navigation/react-navigation/pull/9970/files#r784475821](https://github.com//github.com/react-navigation/react-navigation/pull/9970/files/issues/r784475821) [/github.com/react-navigation/react-navigation/blob/fb84805c889bbb7059e7e95592c004aea2a510d6/packages/native/src/useLinking.tsx#L84](https://github.com//github.com/react-navigation/react-navigation/blob/fb84805c889bbb7059e7e95592c004aea2a510d6/packages/native/src/useLinking.tsx/issues/L84) [/github.com/react-navigation/react-navigation/blob/fb84805c889bbb7059e7e95592c004aea2a510d6/packages/native/src/useLinking.tsx#L86](https://github.com//github.com/react-navigation/react-navigation/blob/fb84805c889bbb7059e7e95592c004aea2a510d6/packages/native/src/useLinking.tsx/issues/L86) [/github.com/react-navigation/react-navigation/blob/fb84805c889bbb7059e7e95592c004aea2a510d6/packages/native/src/useLinking.tsx#L108](https://github.com//github.com/react-navigation/react-navigation/blob/fb84805c889bbb7059e7e95592c004aea2a510d6/packages/native/src/useLinking.tsx/issues/L108) [/github.com/react-navigation/react-navigation/blob/fb84805c889bbb7059e7e95592c004aea2a510d6/packages/native/src/useLinking.tsx#L110](https://github.com//github.com/react-navigation/react-navigation/blob/fb84805c889bbb7059e7e95592c004aea2a510d6/packages/native/src/useLinking.tsx/issues/L110)
* update URL on web when params change. fixes [#10046](https://github.com/react-navigation/react-navigation/issues/10046) ([4468b96](https://github.com/react-navigation/react-navigation/commit/4468b96db5065be8342483392d939742d21b20bc))
* **web:** avoid passing undefined root state in web ([#10186](https://github.com/react-navigation/react-navigation/issues/10186)) ([9087439](https://github.com/react-navigation/react-navigation/commit/90874397e653a6db642822bff18014a3e5980fed)), closes [#10185](https://github.com/react-navigation/react-navigation/issues/10185)

## [6.0.6](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@6.0.5...@react-navigation/native@6.0.6) (2021-10-12)

**Note:** Version bump only for package @react-navigation/native

## [6.0.5](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@6.0.4...@react-navigation/native@6.0.5) (2021-10-09)

**Note:** Version bump only for package @react-navigation/native

## [6.0.4](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@6.0.3...@react-navigation/native@6.0.4) (2021-09-26)

### Bug Fixes

* fix building link with useLinkProps ([bcdc559](https://github.com/react-navigation/react-navigation/commit/bcdc55975d64b8a5267f0b0dc47efb395a409762))

## [6.0.3](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@6.0.2...@react-navigation/native@6.0.3) (2021-09-26)

### Bug Fixes

* fix href with useLinkProps. fixes [#9930](https://github.com/react-navigation/react-navigation/issues/9930) ([4ae53e1](https://github.com/react-navigation/react-navigation/commit/4ae53e1705e39aee75041928c07a56ec110bfd05))
* fix navigation when going back and forth in history on web ([#9970](https://github.com/react-navigation/react-navigation/issues/9970)) ([fb84805](https://github.com/react-navigation/react-navigation/commit/fb84805c889bbb7059e7e95592c004aea2a510d6)), closes [#9408](https://github.com/react-navigation/react-navigation/issues/9408) [#9128](https://github.com/react-navigation/react-navigation/issues/9128)
* make useScrollToTop work with react-native-largelist ([#9960](https://github.com/react-navigation/react-navigation/issues/9960)) ([073fd57](https://github.com/react-navigation/react-navigation/commit/073fd57537466a054dc902e915430f69bbe363e1))
* use console.error for linking conflicts instead of throwing ([4b36bcf](https://github.com/react-navigation/react-navigation/commit/4b36bcf346a6196bbc8d5792e8eb4614709161a2))

## [6.0.2](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@6.0.1...@react-navigation/native@6.0.2) (2021-08-07)

### Bug Fixes

* fix crash in useLinkTo when passing an object ([#9800](https://github.com/react-navigation/react-navigation/issues/9800)) ([dfd0cc7](https://github.com/react-navigation/react-navigation/commit/dfd0cc78fe4531ba7c957f826bc556829e231735))

## [6.0.1](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@6.0.0...@react-navigation/native@6.0.1) (2021-08-03)

**Note:** Version bump only for package @react-navigation/native

# [6.0.0](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@6.0.0-next.17...@react-navigation/native@6.0.0) (2021-08-01)

### Features

* add a way to filter out deep links from being handled ([c322b05](https://github.com/react-navigation/react-navigation/commit/c322b0501c6a9941a033471aed9e5b486b3ace7e))

# [6.0.0-next.17](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@6.0.0-next.16...@react-navigation/native@6.0.0-next.17) (2021-07-16)

**Note:** Version bump only for package @react-navigation/native

# [6.0.0-next.16](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@6.0.0-next.15...@react-navigation/native@6.0.0-next.16) (2021-07-16)

**Note:** Version bump only for package @react-navigation/native

# [6.0.0-next.15](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@6.0.0-next.13...@react-navigation/native@6.0.0-next.15) (2021-07-01)

### Bug Fixes

* disable duplicate linking check for independent containers ([20b8ebd](https://github.com/react-navigation/react-navigation/commit/20b8ebd40547d93ccf626fcd9dad327fe1807b52))

# [6.0.0-next.14](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@6.0.0-next.13...@react-navigation/native@6.0.0-next.14) (2021-06-10)

**Note:** Version bump only for package @react-navigation/native

# [6.0.0-next.13](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@6.0.0-next.12...@react-navigation/native@6.0.0-next.13) (2021-05-29)

### Bug Fixes

* validate property names in linking config ([324ea71](https://github.com/react-navigation/react-navigation/commit/324ea7181db6b743f512854be267cc9d65975b6f))

# [6.0.0-next.12](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@6.0.0-next.11...@react-navigation/native@6.0.0-next.12) (2021-05-29)

### Bug Fixes

* try to fix [#9631](https://github.com/react-navigation/react-navigation/issues/9631) ([b4d7b0e](https://github.com/react-navigation/react-navigation/commit/b4d7b0ee86c09419a18357867a0a25bb90d960c0))

# [6.0.0-next.11](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@6.0.0-next.10...@react-navigation/native@6.0.0-next.11) (2021-05-27)

**Note:** Version bump only for package @react-navigation/native

# [6.0.0-next.10](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@6.0.0-next.9...@react-navigation/native@6.0.0-next.10) (2021-05-26)

### Features

* expose container ref in useNavigation ([1d40279](https://github.com/react-navigation/react-navigation/commit/1d40279db18ab2aed12517ed3ca6af6d509477d2))

# [6.0.0-next.9](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@6.0.0-next.8...@react-navigation/native@6.0.0-next.9) (2021-05-23)

### Features

* initial implementation of a flipper plugin ([d6f6f5f](https://github.com/react-navigation/react-navigation/commit/d6f6f5f94db85bd9166a5a97889c37690846d519))

# [6.0.0-next.8](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@6.0.0-next.7...@react-navigation/native@6.0.0-next.8) (2021-05-16)

### Bug Fixes

* add ability to pass generic params to Link ([9c30c42](https://github.com/react-navigation/react-navigation/commit/9c30c42c0bddbc90c58b79a8be6d57e57a131e77))

# [6.0.0-next.7](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@6.0.0-next.6...@react-navigation/native@6.0.0-next.7) (2021-05-10)

### Features

* return a NavigationContent component from useNavigationBuilder ([1179d56](https://github.com/react-navigation/react-navigation/commit/1179d56c5008270753feef41acdc1dbd2191efcf))

# [6.0.0-next.6](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@6.0.0-next.5...@react-navigation/native@6.0.0-next.6) (2021-05-09)

**Note:** Version bump only for package @react-navigation/native

# [6.0.0-next.5](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@6.0.0-next.4...@react-navigation/native@6.0.0-next.5) (2021-05-09)

**Note:** Version bump only for package @react-navigation/native

# [6.0.0-next.4](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@6.0.0-next.3...@react-navigation/native@6.0.0-next.4) (2021-05-09)

### Features

* add ability to specify root param list ([b28bfdd](https://github.com/react-navigation/react-navigation/commit/b28bfddc17cbf3996fac04a34b2a7085ecf88be5))
* support navigate-like object in Link ([1478659](https://github.com/react-navigation/react-navigation/commit/14786594c004d8176570f1a4ab013b57b3180665))

# [6.0.0-next.3](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@6.0.0-next.2...@react-navigation/native@6.0.0-next.3) (2021-05-01)

### Features

* add helper and hook for container ref ([0ecd112](https://github.com/react-navigation/react-navigation/commit/0ecd112ec9786a26261ada3d33ef44dc1ec84da0))

# [6.0.0-next.2](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@6.0.0-next.1...@react-navigation/native@6.0.0-next.2) (2021-04-08)

**Note:** Version bump only for package @react-navigation/native

# [6.0.0-next.1](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@6.0.0...@react-navigation/native@6.0.0-next.1) (2021-03-10)

**Note:** Version bump only for package @react-navigation/native

# [6.0.0-next.0](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@5.8.9...@react-navigation/native@6.0.0-next.0) (2021-03-09)

### Bug Fixes

* address breaking change in react-native for Linking ([61c6bb0](https://github.com/react-navigation/react-navigation/commit/61c6bb01b9e3aacaf93ecc7398b6c45834a2216d))
* default to backBehavior: firstRoute for TabRouter ([8bdc6c6](https://github.com/react-navigation/react-navigation/commit/8bdc6c6b9bc957a00a01eec2fcf6f971998c9380))
* drop dangerously prefix from getState and getParent ([227f133](https://github.com/react-navigation/react-navigation/commit/227f133536af85dc5ff85eeb269b76ed80cd3f05))
* normalize prefix when parsing. fixes [#9081](https://github.com/react-navigation/react-navigation/issues/9081) ([fd034fe](https://github.com/react-navigation/react-navigation/commit/fd034fea35cd0ae23dac979d90d8fc8598dadcc3))
* support sync getInitialURL in native useLinking ([52dd4e7](https://github.com/react-navigation/react-navigation/commit/52dd4e7ac92e3e176ac9f106e646ff6e300f3412))

### Features

* associate path with the route it opens when deep linking ([#9384](https://github.com/react-navigation/react-navigation/issues/9384)) ([86e64fd](https://github.com/react-navigation/react-navigation/commit/86e64fdcd81a57cf3f3bdab4c9035b52984e7009)), closes [#9102](https://github.com/react-navigation/react-navigation/issues/9102)
* stop exporting useLinking hook ([5a9a1ed](https://github.com/react-navigation/react-navigation/commit/5a9a1edae7366d26af3494de341d9503a011974a))

### BREAKING CHANGES

* Returning to first route after pressing back seems more common in apps. This commit changes the default for tab and drawer navigators to follow this common practice. To preserve previous behavior, you can pass backBehavior=history to tab and drawer navigators.
* we have added linking prop for the same use case which is easier to use. so no need to export useLinking anymore.

## [5.8.9](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@5.8.8...@react-navigation/native@5.8.9) (2020-11-10)

**Note:** Version bump only for package @react-navigation/native

## [5.8.8](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@5.8.7...@react-navigation/native@5.8.8) (2020-11-09)

**Note:** Version bump only for package @react-navigation/native

## [5.8.7](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@5.8.6...@react-navigation/native@5.8.7) (2020-11-08)

**Note:** Version bump only for package @react-navigation/native

## [5.8.6](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@5.8.5...@react-navigation/native@5.8.6) (2020-11-04)

### Bug Fixes

* ignore any errors from deep linking ([4c2379c](https://github.com/react-navigation/react-navigation/commit/4c2379cec1e661aa132002fd1c50909ea64cb983))

## [5.8.5](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@5.8.4...@react-navigation/native@5.8.5) (2020-11-04)

**Note:** Version bump only for package @react-navigation/native

## [5.8.4](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@5.8.3...@react-navigation/native@5.8.4) (2020-11-03)

**Note:** Version bump only for package @react-navigation/native

## [5.8.3](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@5.8.2...@react-navigation/native@5.8.3) (2020-11-03)

### Bug Fixes

* make sure that invalid linking config doesn't work if app is open ([52451d1](https://github.com/react-navigation/react-navigation/commit/52451d11094b8551e3c6950b3e005d68225c7da9))

## [5.8.2](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@5.8.1...@react-navigation/native@5.8.2) (2020-10-30)

**Note:** Version bump only for package @react-navigation/native

## [5.8.1](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@5.8.0...@react-navigation/native@5.8.1) (2020-10-28)

**Note:** Version bump only for package @react-navigation/native

# [5.8.0](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@5.7.6...@react-navigation/native@5.8.0) (2020-10-24)

### Features

* add `getInitialURL` and `subscribe` options to linking config ([748e92f](https://github.com/react-navigation/react-navigation/commit/748e92f120b9ff73c6b1e14515f60c76701081db))
* allow deep linking to reset state ([#8973](https://github.com/react-navigation/react-navigation/issues/8973)) ([7f3b27a](https://github.com/react-navigation/react-navigation/commit/7f3b27a9ec8edd9604ac19774baa1f60963ccdc9)), closes [#8952](https://github.com/react-navigation/react-navigation/issues/8952)
* support wildcard string prefixes ([#8942](https://github.com/react-navigation/react-navigation/issues/8942)) ([23ab350](https://github.com/react-navigation/react-navigation/commit/23ab3504921b7e741a48d66c6a953905206df4b7)), closes [#8941](https://github.com/react-navigation/react-navigation/issues/8941)

## [5.7.6](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@5.7.5...@react-navigation/native@5.7.6) (2020-10-07)

### Bug Fixes

* add missing check for initial state on web ([9e36508](https://github.com/react-navigation/react-navigation/commit/9e3650831c22b47130d2b388390f7eb7910fe91d))

## [5.7.5](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@5.7.4...@react-navigation/native@5.7.5) (2020-09-28)

### Bug Fixes

* check for correct resolved value in useThenable. fixes [#8798](https://github.com/react-navigation/react-navigation/issues/8798) ([cc8f1f4](https://github.com/react-navigation/react-navigation/commit/cc8f1f4205373f605fc457b40666305b3e117772))

## [5.7.4](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@5.7.3...@react-navigation/native@5.7.4) (2020-09-22)

**Note:** Version bump only for package @react-navigation/native

## [5.7.3](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@5.7.2...@react-navigation/native@5.7.3) (2020-08-04)

### Bug Fixes

* make sure we don't exit the page when going back ([2a48b91](https://github.com/react-navigation/react-navigation/commit/2a48b917ecaf5b9adcfb5e31fb5bc787d114af23))
* wait longer for history.go and handle interruptions ([b1f1377](https://github.com/react-navigation/react-navigation/commit/b1f13774295465942aafa1b0ff611b9eebccbd77))

## [5.7.2](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@5.7.1...@react-navigation/native@5.7.2) (2020-07-28)

**Note:** Version bump only for package @react-navigation/native

## [5.7.1](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@5.7.0...@react-navigation/native@5.7.1) (2020-07-19)

**Note:** Version bump only for package @react-navigation/native

# [5.7.0](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@5.6.1...@react-navigation/native@5.7.0) (2020-07-10)

### Bug Fixes

* ensure correct document title after going back on Chrome ([8f5286e](https://github.com/react-navigation/react-navigation/commit/8f5286ef501d2e88cffbe4f7d8cdeb23a4af6cf1))
* tweak border color to match iOS default ([c665c02](https://github.com/react-navigation/react-navigation/commit/c665c027a6531cf841690940a7e2cb4ea498ba03))

### Features

* add a hook to update document title ([13c9d1e](https://github.com/react-navigation/react-navigation/commit/13c9d1e281b4626199671bce11ba62d83767564f))
* add support for badges to bottom tab bar ([96c7b68](https://github.com/react-navigation/react-navigation/commit/96c7b688ce773b3dd1f1cf7775367cd7080c94a2))

## [5.6.1](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@5.6.0...@react-navigation/native@5.6.1) (2020-06-25)

**Note:** Version bump only for package @react-navigation/native

# [5.6.0](https://github.com/react-navigation/react-navigation/compare/@react-navigation/native@5.5.1...@react-navigation/native@5.6.0) (2020-06-24)

### Bug Fixes

* fix forward with history API. closes [#8409](https://github.com/react-navigation/react-navigation/issues/8409) ([d85d27c](https://github.com/react-navigation/react-navigation/commit/d85d27c43252630ea5c093fa6ad0d5a8c502b7c9))

### Features

* add an onReady callback to the container ([#8491](https://github.com/react-navigation/react-navigation/issues/8491)) ([8177c45](https://github.com/react-navigation/react-navigation/commit/8177c45d14ca6d1552574ad9ac740723f9cc8f5b))
* rework linking configuration to be more strict ([#8502](https://github.com/react-navigation/react-navigation/issues/8502)) ([a021cfb](https://github.com/react-navigation/react-navigation/commit/a021cfb8af4afd50f785f6ee9b51d361e25704ca))

## [5.5.1](https://github.com/react-navigation/react-navigation/tree/main/packages/native/compare/@react-navigation/native@5.5.0...@react-navigation/native@5.5.1) (2020-06-06)

**Note:** Version bump only for package @react-navigation/native

# [5.5.0](https://github.com/react-navigation/react-navigation/tree/main/packages/native/compare/@react-navigation/native@5.4.3...@react-navigation/native@5.5.0) (2020-05-27)

### Bug Fixes

* export types from /native ([af1722d](https://github.com/react-navigation/react-navigation/tree/main/packages/native/commit/af1722d1e915f3ec234df202f74c4b4c631472c7))

### Features

* add a `ServerContainer` component for SSR ([#8297](https://github.com/react-navigation/react-navigation/tree/main/packages/native/issues/8297)) ([68e750d](https://github.com/react-navigation/react-navigation/tree/main/packages/native/commit/68e750d5a6d198a2f5bdb86ba631de0a27732943))
* add ref to get current options in `ServerContainer` ([#8333](https://github.com/react-navigation/react-navigation/tree/main/packages/native/issues/8333)) ([0b1a718](https://github.com/react-navigation/react-navigation/tree/main/packages/native/commit/0b1a718756e208d84b20e45ca56004332308ad54))

## [5.4.3](https://github.com/react-navigation/react-navigation/tree/main/packages/native/compare/@react-navigation/native@5.4.2...@react-navigation/native@5.4.3) (2020-05-23)

**Note:** Version bump only for package @react-navigation/native

## [5.4.2](https://github.com/react-navigation/react-navigation/tree/main/packages/native/compare/@react-navigation/native@5.4.1...@react-navigation/native@5.4.2) (2020-05-20)

**Note:** Version bump only for package @react-navigation/native

## [5.4.1](https://github.com/react-navigation/react-navigation/tree/main/packages/native/compare/@react-navigation/native@5.4.0...@react-navigation/native@5.4.1) (2020-05-20)

**Note:** Version bump only for package @react-navigation/native

# [5.4.0](https://github.com/react-navigation/react-navigation/tree/main/packages/native/compare/@react-navigation/native@5.3.2...@react-navigation/native@5.4.0) (2020-05-16)

### Bug Fixes

* fix types for linking options ([d14f38b](https://github.com/react-navigation/react-navigation/tree/main/packages/native/commit/d14f38b80ad569d5828c1919cea426c659173924))

### Features

* add a PathConfig type ([60cb3c9](https://github.com/react-navigation/react-navigation/tree/main/packages/native/commit/60cb3c9ba76d7ef166c9fe8b55f23728975b5b6e))

## [5.3.2](https://github.com/react-navigation/react-navigation/tree/main/packages/native/compare/@react-navigation/native@5.3.1...@react-navigation/native@5.3.2) (2020-05-14)

**Note:** Version bump only for package @react-navigation/native

## [5.3.1](https://github.com/react-navigation/react-navigation/tree/main/packages/native/compare/@react-navigation/native@5.3.0...@react-navigation/native@5.3.1) (2020-05-14)

**Note:** Version bump only for package @react-navigation/native

# [5.3.0](https://github.com/react-navigation/react-navigation/tree/main/packages/native/compare/@react-navigation/native@5.2.6...@react-navigation/native@5.3.0) (2020-05-10)

### Features

* initialState should take priority over deep link ([039017b](https://github.com/react-navigation/react-navigation/tree/main/packages/native/commit/039017bc2af69120d2d10e8f2c8a62919c37eb65))

## [5.2.6](https://github.com/react-navigation/react-navigation/tree/main/packages/native/compare/@react-navigation/native@5.2.5...@react-navigation/native@5.2.6) (2020-05-08)

### Bug Fixes

* fix building typescript definitions. closes [#8216](https://github.com/react-navigation/react-navigation/tree/main/packages/native/issues/8216) ([47a1229](https://github.com/react-navigation/react-navigation/tree/main/packages/native/commit/47a12298378747edd2d22e54dc1c8677f98c49b4))

## [5.2.5](https://github.com/react-navigation/react-navigation/tree/main/packages/native/compare/@react-navigation/native@5.2.4...@react-navigation/native@5.2.5) (2020-05-08)

### Bug Fixes

* return a promise-like from getInitialState ([#8210](https://github.com/react-navigation/react-navigation/tree/main/packages/native/issues/8210)) ([85ae378](https://github.com/react-navigation/react-navigation/tree/main/packages/native/commit/85ae378d8cb1073895b281e13ebccee881d4c062))

## [5.2.4](https://github.com/react-navigation/react-navigation/tree/main/packages/native/compare/@react-navigation/native@5.2.3...@react-navigation/native@5.2.4) (2020-05-05)

### Bug Fixes

* return undefined for buildLink if linking is not enabled ([9fd2635](https://github.com/react-navigation/react-navigation/tree/main/packages/native/commit/9fd2635756362c8da79656b4d9b101bebaaf7003))

## [5.2.3](https://github.com/react-navigation/react-navigation/tree/main/packages/native/compare/@react-navigation/native@5.2.2...@react-navigation/native@5.2.3) (2020-05-01)

### Bug Fixes

* default linking enabled to true ([c7b8e2e](https://github.com/react-navigation/react-navigation/tree/main/packages/native/commit/c7b8e2e9666733143eef156b27f3e4995c36b856))

## [5.2.2](https://github.com/react-navigation/react-navigation/tree/main/packages/native/compare/@react-navigation/native@5.2.1...@react-navigation/native@5.2.2) (2020-05-01)

### Bug Fixes

* don't throw when using 'useLinking'. fixes [#8171](https://github.com/react-navigation/react-navigation/tree/main/packages/native/issues/8171) ([10eca8b](https://github.com/react-navigation/react-navigation/tree/main/packages/native/commit/10eca8b92edbce6dbef8abaf189e4b59a29b3748))

## [5.2.1](https://github.com/react-navigation/react-navigation/tree/main/packages/native/compare/@react-navigation/native@5.2.0...@react-navigation/native@5.2.1) (2020-04-30)

### Bug Fixes

* render fallback only if linking is enabled. closes [#8161](https://github.com/react-navigation/react-navigation/tree/main/packages/native/issues/8161) ([1c075ff](https://github.com/react-navigation/react-navigation/tree/main/packages/native/commit/1c075ffb169d233ed0515efea264a5a69b4de52e))

# [5.2.0](https://github.com/react-navigation/react-navigation/tree/main/packages/native/compare/@react-navigation/native@5.1.7...@react-navigation/native@5.2.0) (2020-04-30)

### Bug Fixes

* add catch to thenable returned by getInitialState ([d6fa279](https://github.com/react-navigation/react-navigation/tree/main/packages/native/commit/d6fa279d9371c7a6403d10d209a2a64147891c63))
* return onPress instead of onClick for useLinkProps ([ae5442e](https://github.com/react-navigation/react-navigation/tree/main/packages/native/commit/ae5442ebe812b91fa1f12164f27d1aeed918ab0e))

### Features

* add `useLinkBuilder` hook to build links ([2792f43](https://github.com/react-navigation/react-navigation/tree/main/packages/native/commit/2792f438fe45428fe193e3708fee7ad61966cbf4))
* add a useLinkProps hook ([f2291d1](https://github.com/react-navigation/react-navigation/tree/main/packages/native/commit/f2291d110faa2aa8e10c9133c1c0c28d54af7917))
* add action prop to Link ([942d2be](https://github.com/react-navigation/react-navigation/tree/main/packages/native/commit/942d2be2c72720469475ce12ec8df23825994dbf))
* add Link component as useLinkTo hook for navigating to links ([2573b5b](https://github.com/react-navigation/react-navigation/tree/main/packages/native/commit/2573b5beaac1240434e52f3f57bb29da2f541c88))

## [5.1.7](https://github.com/react-navigation/react-navigation/tree/main/packages/native/compare/@react-navigation/native@5.1.6...@react-navigation/native@5.1.7) (2020-04-27)

**Note:** Version bump only for package @react-navigation/native

## [5.1.6](https://github.com/react-navigation/react-navigation/tree/main/packages/native/compare/@react-navigation/native@5.1.5...@react-navigation/native@5.1.6) (2020-04-17)

### Bug Fixes

* handle in-page go back when there's no history ([6bdf6ae](https://github.com/react-navigation/react-navigation/tree/main/packages/native/commit/6bdf6ae4ed0f83ac1deb3172d9075a6a2adbbe11)), closes [#7852](https://github.com/react-navigation/react-navigation/tree/main/packages/native/issues/7852)

## [5.1.5](https://github.com/react-navigation/react-navigation/tree/main/packages/native/compare/@react-navigation/native@5.1.4...@react-navigation/native@5.1.5) (2020-04-08)

**Note:** Version bump only for package @react-navigation/native

## [5.1.4](https://github.com/react-navigation/react-navigation/tree/main/packages/native/compare/@react-navigation/native@5.1.3...@react-navigation/native@5.1.4) (2020-03-30)

**Note:** Version bump only for package @react-navigation/native

## [5.1.3](https://github.com/react-navigation/react-navigation/tree/main/packages/native/compare/@react-navigation/native@5.1.2...@react-navigation/native@5.1.3) (2020-03-23)

### Bug Fixes

* add info about android launchMode in useLinking error ([d94e43c](https://github.com/react-navigation/react-navigation/tree/main/packages/native/commit/d94e43c3c8625b209a5c883b8cb560496d07fda7))

## [5.1.2](https://github.com/react-navigation/react-navigation/tree/main/packages/native/compare/@react-navigation/native@5.1.1...@react-navigation/native@5.1.2) (2020-03-22)

**Note:** Version bump only for package @react-navigation/native

## [5.1.1](https://github.com/react-navigation/react-navigation/tree/main/packages/native/compare/@react-navigation/native@5.1.0...@react-navigation/native@5.1.1) (2020-03-19)

**Note:** Version bump only for package @react-navigation/native

# [5.1.0](https://github.com/react-navigation/react-navigation/tree/main/packages/native/compare/@react-navigation/native@5.0.10...@react-navigation/native@5.1.0) (2020-03-17)

### Features

* add permanent drawer type ([#7818](https://github.com/react-navigation/react-navigation/tree/main/packages/native/issues/7818)) ([6a5d0a0](https://github.com/react-navigation/react-navigation/tree/main/packages/native/commit/6a5d0a035afae60d91aef78401ec8826295746fe))

## [5.0.10](https://github.com/react-navigation/react-navigation/tree/main/packages/native/compare/@react-navigation/native@5.0.9...@react-navigation/native@5.0.10) (2020-03-16)

**Note:** Version bump only for package @react-navigation/native

## [5.0.9](https://github.com/react-navigation/react-navigation/tree/main/packages/native/compare/@react-navigation/native@5.0.8...@react-navigation/native@5.0.9) (2020-03-03)

**Note:** Version bump only for package @react-navigation/native

## [5.0.8](https://github.com/react-navigation/react-navigation/tree/main/packages/native/compare/@react-navigation/native@5.0.7...@react-navigation/native@5.0.8) (2020-02-26)

**Note:** Version bump only for package @react-navigation/native

## [5.0.7](https://github.com/react-navigation/react-navigation/tree/main/packages/native/compare/@react-navigation/native@5.0.6...@react-navigation/native@5.0.7) (2020-02-21)

**Note:** Version bump only for package @react-navigation/native

## [5.0.6](https://github.com/react-navigation/react-navigation/tree/main/packages/native/compare/@react-navigation/native@5.0.5...@react-navigation/native@5.0.6) (2020-02-19)

**Note:** Version bump only for package @react-navigation/native

## [5.0.5](https://github.com/react-navigation/react-navigation/tree/main/packages/native/compare/@react-navigation/native@5.0.4...@react-navigation/native@5.0.5) (2020-02-14)

**Note:** Version bump only for package @react-navigation/native

## [5.0.4](https://github.com/react-navigation/react-navigation/tree/main/packages/native/compare/@react-navigation/native@5.0.3...@react-navigation/native@5.0.4) (2020-02-14)

**Note:** Version bump only for package @react-navigation/native

## [5.0.3](https://github.com/react-navigation/react-navigation/tree/main/packages/native/compare/@react-navigation/native@5.0.2...@react-navigation/native@5.0.3) (2020-02-12)

**Note:** Version bump only for package @react-navigation/native

## [5.0.2](https://github.com/react-navigation/react-navigation/tree/main/packages/native/compare/@react-navigation/native@5.0.1...@react-navigation/native@5.0.2) (2020-02-11)

### Bug Fixes

* make getInitialState async on web ([6c6102b](https://github.com/react-navigation/react-navigation/tree/main/packages/native/commit/6c6102b4597b5f0e3eada9e802bc5c171ee988d0))

## [5.0.1](https://github.com/react-navigation/react-navigation/tree/main/packages/native/compare/@react-navigation/native@5.0.0-alpha.35...@react-navigation/native@5.0.1) (2020-02-10)

**Note:** Version bump only for package @react-navigation/native

# [5.0.0-alpha.35](https://github.com/react-navigation/react-navigation/tree/main/packages/native/compare/@react-navigation/native@5.0.0-alpha.34...@react-navigation/native@5.0.0-alpha.35) (2020-02-04)

**Note:** Version bump only for package @react-navigation/native

# [5.0.0-alpha.34](https://github.com/react-navigation/react-navigation/tree/main/packages/native/compare/@react-navigation/native@5.0.0-alpha.33...@react-navigation/native@5.0.0-alpha.34) (2020-02-04)

**Note:** Version bump only for package @react-navigation/native

# [5.0.0-alpha.33](https://github.com/react-navigation/react-navigation/tree/main/packages/native/compare/@react-navigation/native@5.0.0-alpha.32...@react-navigation/native@5.0.0-alpha.33) (2020-02-03)

**Note:** Version bump only for package @react-navigation/native

# [5.0.0-alpha.32](https://github.com/react-navigation/react-navigation/tree/main/packages/native/compare/@react-navigation/native@5.0.0-alpha.29...@react-navigation/native@5.0.0-alpha.32) (2020-02-02)

### Bug Fixes

* add licenses ([0c159db](https://github.com/react-navigation/react-navigation/tree/main/packages/native/commit/0c159db4c9bc85e83b5cfe6819ab2562669a4d8f))

### Features

* add error if multiple instances of useLinking are used ([#310](https://github.com/react-navigation/react-navigation/tree/main/packages/native/issues/310)) ([4bc0c8f](https://github.com/react-navigation/react-navigation/tree/main/packages/native/commit/4bc0c8f66f98c0f8ce4e766648125640d01780c4))
* integrate with history API on web ([5a3f835](https://github.com/react-navigation/react-navigation/tree/main/packages/native/commit/5a3f8356b05bff7ed20893a5db6804612da3e568))

# [5.0.0-alpha.30](https://github.com/react-navigation/react-navigation/tree/main/packages/native/compare/@react-navigation/native@5.0.0-alpha.29...@react-navigation/native@5.0.0-alpha.30) (2020-02-02)

### Bug Fixes

* add licenses ([0c159db](https://github.com/react-navigation/react-navigation/tree/main/packages/native/commit/0c159db4c9bc85e83b5cfe6819ab2562669a4d8f))

### Features

* add error if multiple instances of useLinking are used ([#310](https://github.com/react-navigation/react-navigation/tree/main/packages/native/issues/310)) ([4bc0c8f](https://github.com/react-navigation/react-navigation/tree/main/packages/native/commit/4bc0c8f66f98c0f8ce4e766648125640d01780c4))
* integrate with history API on web ([5a3f835](https://github.com/react-navigation/react-navigation/tree/main/packages/native/commit/5a3f8356b05bff7ed20893a5db6804612da3e568))

# [5.0.0-alpha.29](https://github.com/react-navigation/react-navigation/tree/main/packages/native/compare/@react-navigation/native@5.0.0-alpha.28...@react-navigation/native@5.0.0-alpha.29) (2020-01-24)

**Note:** Version bump only for package @react-navigation/native

# [5.0.0-alpha.28](https://github.com/react-navigation/react-navigation/tree/main/packages/native/compare/@react-navigation/native@5.0.0-alpha.27...@react-navigation/native@5.0.0-alpha.28) (2020-01-23)

### Features

* let the navigator specify if default can be prevented ([da67e13](https://github.com/react-navigation/react-navigation/tree/main/packages/native/commit/da67e134d2157201360427d3c10da24f24cae7aa))

# [5.0.0-alpha.27](https://github.com/react-navigation/react-navigation/tree/main/packages/native/compare/@react-navigation/native@5.0.0-alpha.26...@react-navigation/native@5.0.0-alpha.27) (2020-01-14)

**Note:** Version bump only for package @react-navigation/native

# [5.0.0-alpha.26](https://github.com/react-navigation/react-navigation/tree/main/packages/native/compare/@react-navigation/native@5.0.0-alpha.25...@react-navigation/native@5.0.0-alpha.26) (2020-01-13)

### Bug Fixes

* make sure paths aren't aliased when building definitions ([65a5dac](https://github.com/react-navigation/react-navigation/tree/main/packages/native/commit/65a5dac2bf887f4ba081ab15bd4c9870bb15697f)), closes [#265](https://github.com/react-navigation/react-navigation/tree/main/packages/native/issues/265)

# [5.0.0-alpha.25](https://github.com/react-navigation/react-navigation/tree/main/packages/native/compare/@react-navigation/native@5.0.0-alpha.24...@react-navigation/native@5.0.0-alpha.25) (2020-01-13)

**Note:** Version bump only for package @react-navigation/native

# [5.0.0-alpha.24](https://github.com/react-navigation/react-navigation/tree/main/packages/native/compare/@react-navigation/native@5.0.0-alpha.22...@react-navigation/native@5.0.0-alpha.24) (2020-01-09)

**Note:** Version bump only for package @react-navigation/native

# [5.0.0-alpha.23](https://github.com/react-navigation/react-navigation/tree/main/packages/native/compare/@react-navigation/native@5.0.0-alpha.22...@react-navigation/native@5.0.0-alpha.23) (2020-01-09)

**Note:** Version bump only for package @react-navigation/native

# [5.0.0-alpha.22](https://github.com/react-navigation/navigation-ex/compare/@react-navigation/native@5.0.0-alpha.21...@react-navigation/native@5.0.0-alpha.22) (2020-01-01)

**Note:** Version bump only for package @react-navigation/native

# [5.0.0-alpha.21](https://github.com/react-navigation/navigation-ex/compare/@react-navigation/native@5.0.0-alpha.20...@react-navigation/native@5.0.0-alpha.21) (2019-12-19)

**Note:** Version bump only for package @react-navigation/native

# [5.0.0-alpha.20](https://github.com/react-navigation/navigation-ex/compare/@react-navigation/native@5.0.0-alpha.19...@react-navigation/native@5.0.0-alpha.20) (2019-12-16)

### Features

* add nested config in deep linking ([#210](https://github.com/react-navigation/navigation-ex/issues/210)) ([8002d51](https://github.com/react-navigation/navigation-ex/commit/8002d5179524a7211c37760a4ed45e8c12af4358)), closes [#154](https://github.com/react-navigation/navigation-ex/issues/154)

# [5.0.0-alpha.19](https://github.com/react-navigation/navigation-ex/compare/@react-navigation/native@5.0.0-alpha.18...@react-navigation/native@5.0.0-alpha.19) (2019-12-14)

### Features

* add custom theme support ([#211](https://github.com/react-navigation/navigation-ex/issues/211)) ([00fc616](https://github.com/react-navigation/navigation-ex/commit/00fc616de0572bade8aa85052cdc8290360b1d7f))

# [5.0.0-alpha.18](https://github.com/react-navigation/navigation-ex/compare/@react-navigation/native@5.0.0-alpha.17...@react-navigation/native@5.0.0-alpha.18) (2019-12-11)

**Note:** Version bump only for package @react-navigation/native

# [5.0.0-alpha.17](https://github.com/react-navigation/navigation-ex/compare/@react-navigation/native@5.0.0-alpha.16...@react-navigation/native@5.0.0-alpha.17) (2019-12-10)

**Note:** Version bump only for package @react-navigation/native

# [5.0.0-alpha.16](https://github.com/react-navigation/navigation-ex/compare/@react-navigation/native@5.0.0-alpha.15...@react-navigation/native@5.0.0-alpha.16) (2019-11-17)

**Note:** Version bump only for package @react-navigation/native

# [5.0.0-alpha.15](https://github.com/react-navigation/navigation-ex/compare/@react-navigation/native@5.0.0-alpha.14...@react-navigation/native@5.0.0-alpha.15) (2019-11-08)

### Bug Fixes

* don't call getNode if ref is already scrollable ([#162](https://github.com/react-navigation/navigation-ex/issues/162)) ([66551f2](https://github.com/react-navigation/navigation-ex/commit/66551f2))

# [5.0.0-alpha.14](https://github.com/react-navigation/navigation-ex/compare/@react-navigation/native@5.0.0-alpha.13...@react-navigation/native@5.0.0-alpha.14) (2019-10-30)

### Bug Fixes

* support scroll to top in navigators nested in tab ([50dea65](https://github.com/react-navigation/navigation-ex/commit/50dea65))

# [5.0.0-alpha.13](https://github.com/react-navigation/navigation-ex/compare/@react-navigation/native@5.0.0-alpha.12...@react-navigation/native@5.0.0-alpha.13) (2019-10-22)

**Note:** Version bump only for package @react-navigation/native

# [5.0.0-alpha.12](https://github.com/react-navigation/navigation-ex/compare/@react-navigation/native@5.0.0-alpha.11...@react-navigation/native@5.0.0-alpha.12) (2019-10-15)

### Features

* initial version of native stack ([#102](https://github.com/react-navigation/navigation-ex/issues/102)) ([ba3f718](https://github.com/react-navigation/navigation-ex/commit/ba3f718))

# [5.0.0-alpha.11](https://github.com/react-navigation/navigation-ex/compare/@react-navigation/native@5.0.0-alpha.10...@react-navigation/native@5.0.0-alpha.11) (2019-10-06)

**Note:** Version bump only for package @react-navigation/native

# [5.0.0-alpha.10](https://github.com/react-navigation/navigation-ex/compare/@react-navigation/native@5.0.0-alpha.9...@react-navigation/native@5.0.0-alpha.10) (2019-10-03)

**Note:** Version bump only for package @react-navigation/native

# [5.0.0-alpha.9](https://github.com/react-navigation/navigation-ex/compare/@react-navigation/native@5.0.0-alpha.8...@react-navigation/native@5.0.0-alpha.9) (2019-10-03)

**Note:** Version bump only for package @react-navigation/native

# [5.0.0-alpha.8](https://github.com/react-navigation/navigation-ex/compare/@react-navigation/native@5.0.0-alpha.7...@react-navigation/native@5.0.0-alpha.8) (2019-09-16)

### Features

* make deep link handling more flexible ([849d952](https://github.com/react-navigation/navigation-ex/commit/849d952))
* make example run as bare react-native project as well ([#85](https://github.com/react-navigation/navigation-ex/issues/85)) ([d16c20c](https://github.com/react-navigation/navigation-ex/commit/d16c20c))

# [5.0.0-alpha.7](https://github.com/react-navigation/navigation-ex/compare/@react-navigation/native@5.0.0-alpha.5...@react-navigation/native@5.0.0-alpha.7) (2019-08-31)

**Note:** Version bump only for package @react-navigation/native

# [5.0.0-alpha.6](https://github.com/react-navigation/navigation-ex/compare/@react-navigation/native@5.0.0-alpha.5...@react-navigation/native@5.0.0-alpha.6) (2019-08-31)

**Note:** Version bump only for package @react-navigation/native

# [5.0.0-alpha.5](https://github.com/react-navigation/navigation-ex/compare/@react-navigation/native@5.0.0-alpha.4...@react-navigation/native@5.0.0-alpha.5) (2019-08-29)

### Bug Fixes

* handle both null and undefined in useScrollToTop ([c951027](https://github.com/react-navigation/navigation-ex/commit/c951027))

### Features

* handle animated component wrappers in `useScrollToTop` ([#81](https://github.com/react-navigation/navigation-ex/issues/81)) ([cdbf1e9](https://github.com/react-navigation/navigation-ex/commit/cdbf1e9))
* handle more methods in useScrollToTop ([f9e8c7e](https://github.com/react-navigation/navigation-ex/commit/f9e8c7e))

# [5.0.0-alpha.4](https://github.com/react-navigation/navigation-ex/compare/@react-navigation/native@5.0.0-alpha.3...@react-navigation/native@5.0.0-alpha.4) (2019-08-28)

### Bug Fixes

* fix stack nested in tab always getting reset ([dead4e8](https://github.com/react-navigation/navigation-ex/commit/dead4e8))

# [5.0.0-alpha.3](https://github.com/react-navigation/navigation-ex/compare/@react-navigation/native@5.0.0-alpha.2...@react-navigation/native@5.0.0-alpha.3) (2019-08-27)

### Features

* add hook to scroll to top on tab press ([9e1104c](https://github.com/react-navigation/navigation-ex/commit/9e1104c))
* add native container ([d26b77f](https://github.com/react-navigation/navigation-ex/commit/d26b77f))

# [5.0.0-alpha.2](https://github.com/react-navigation/navigation-ex/compare/@react-navigation/native@5.0.0-alpha.1...@react-navigation/native@5.0.0-alpha.2) (2019-08-22)

### Bug Fixes

* fix path to typescript definitions ([f182315](https://github.com/react-navigation/navigation-ex/commit/f182315))

# 5.0.0-alpha.1 (2019-08-21)

### Bug Fixes

* fix peer deps and add git urls ([6b4fc74](https://github.com/react-navigation/navigation-ex/commit/6b4fc74))

### Features

* add hook for deep link support ([35987ae](https://github.com/react-navigation/navigation-ex/commit/35987ae))
* add native container with back button integration ([#48](https://github.com/react-navigation/navigation-ex/issues/48)) ([b7735af](https://github.com/react-navigation/navigation-ex/commit/b7735af))
