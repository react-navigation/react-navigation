import fs from 'node:fs';
import path from 'node:path';
import { emitKeypressEvents } from 'node:readline';
import { pipeline } from 'node:stream/promises';
import { styleText } from 'node:util';

import config from 'react-native-builder-bob/vite-config';
import { defaultServerConditions, defineConfig, mergeConfig } from 'vite';

function shortcuts() {
  return {
    name: 'shortcuts',
    configureServer(server) {
      const keys = [
        {
          key: 'u',
          description: 'show server url',
          action: () => {
            server.config.logger.info('');
            server.printUrls();
          },
        },
        {
          key: 'o',
          description: 'open in browser',
          action: () => server.openBrowser(),
        },
        {
          key: '?',
          description: 'show url and shortcuts',
          action: () => {
            server.config.logger.info('');
            server.printUrls();
            help();
          },
        },
      ];

      const help = () => {
        server.config.logger.info('');

        for (const s of keys) {
          server.config.logger.info(
            styleText('dim', '  ➜  Press ') +
              styleText('bold', s.key) +
              styleText('dim', ` │ `) +
              styleText('reset', s.description)
          );
        }
      };

      // Prevent Vite's default readline-based shortcuts on initial start.
      // On restart, Vite calls the internal bindCLIShortcuts directly (bypassing this),
      // so shortcuts are set up in the returned function below which runs on every start.
      server.bindCLIShortcuts = () => {
        help();
      };

      return () => {
        if (!server.httpServer || !process.stdin.isTTY || process.env.CI) {
          return;
        }

        emitKeypressEvents(process.stdin);

        process.stdin.setRawMode(true);

        const onKeypress = async (str, key) => {
          if (key?.ctrl && key.name === 'c') {
            server.close();
            process.exit(130);
          }

          if (key?.ctrl || key?.meta || !str) {
            return;
          }

          const shortcut = keys.find((s) => s.key === str);

          if (!shortcut) {
            return;
          }

          process.stdin.off('keypress', onKeypress);

          try {
            await shortcut.action();
          } finally {
            process.stdin.on('keypress', onKeypress);
          }
        };

        process.stdin.on('keypress', onKeypress);

        server.httpServer.on('close', () => {
          process.stdin.off('keypress', onKeypress);

          if (process.stdin.listenerCount('keypress') === 0) {
            process.stdin.setRawMode(false);
          }
        });
      };
    },
  };
}


import pack from '../package.json' with { type: 'json' };

const root = path.join(import.meta.dirname, '..');
const packages = pack.workspaces.flatMap((workspace) =>
  fs
    .globSync(path.posix.join(workspace, 'package.json'), {
      cwd: root,
    })
    .map((packageJsonPath) =>
      JSON.parse(fs.readFileSync(path.join(root, packageJsonPath), 'utf8'))
    )
);

export default defineConfig((env) => {
  const conditions = ['@react-navigation/source'];

  return mergeConfig(config(env), {
    appType: 'custom',
    resolve: {
      conditions,
      dedupe: [
        ...new Set(
          packages.flatMap((pack) => Object.keys(pack.peerDependencies ?? {}))
        ),
      ],
    },
    ssr: {
      noExternal:
        /^(?:@react-native-async-storage|@react-native-vector-icons|@react-navigation)/,
      resolve: {
        conditions: [...defaultServerConditions, ...conditions],
      },
      optimizeDeps: {
        include: [
          'expo',
          '@expo-google-fonts/nunito',
          '@expo-google-fonts/outfit',
          '@expo-google-fonts/roboto-slab',
          '@expo-google-fonts/space-grotesk',
          '@react-native-vector-icons/feather',
          '@react-native-vector-icons/ionicons',
          '@react-native-vector-icons/material-design-icons',
          '@expo/react-native-action-sheet',
          'react-native-safe-area-context',
        ],
      },
    },
    plugins: [
      shortcuts(),
      {
        name: 'react-native-web-import',
        enforce: 'pre',
        resolveId(source, importer) {
          // We want these packages to work without `react-native-web`
          if (
            importer?.startsWith(
              `${path.join(root, 'packages/native')}${path.sep}`
            ) &&
            /^react-native-web(?:\/|$)/.test(source)
          ) {
            throw new Error(
              `The module '${source}' should not be imported at runtime from '${importer}' on Web.`
            );
          }
        },
      },
      {
        name: 'server-rendering',
        configureServer(server) {
          return () => {
            server.middlewares.use(async (request, response, next) => {
              const accept = request.headers.accept;

              if (
                request.method !== 'GET' ||
                (accept !== '*/*' && !accept?.includes('text/html'))
              ) {
                next();
                return;
              }

              try {
                const template = await server.transformIndexHtml(
                  request.originalUrl,
                  fs.readFileSync(
                    path.join(import.meta.dirname, 'index.html'),
                    'utf8'
                  )
                );

                const [before, after] = template.split('<!--ssr-outlet-->');

                if (after == null) {
                  throw new Error('SSR outlet was not found in index.html');
                }

                const { render } = await server.ssrLoadModule('/server.tsx');

                const stream = await render(
                  new URL(request.originalUrl, 'http://localhost')
                );

                response.setHeader('Content-Type', 'text/html');
                response.write(before);

                await pipeline(stream, response, { end: false });

                response.end(after);
              } catch (error) {
                if (error instanceof Error) {
                  server.ssrFixStacktrace(error);
                }

                if (response.headersSent) {
                  response.destroy(error);
                  return;
                }

                next(error);
              }
            });
          };
        },
      },
    ],
  });
});
