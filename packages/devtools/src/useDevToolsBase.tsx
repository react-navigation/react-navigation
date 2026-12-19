import type {
  NavigationAction,
  NavigationContainerEventMap,
  NavigationContainerRef,
  NavigationState,
  PartialState,
} from '@react-navigation/core';
import deepEqual from 'fast-deep-equal';
import * as React from 'react';

import { parseErrorStack, type StackFrame } from './parseErrorStack';

type StackFrameResult = StackFrame & {
  collapse: boolean;
};

type StackResult = {
  stack: StackFrameResult[];
};

type InitData = {
  type: 'init';
  state: NavigationState | undefined;
};

type ActionData = {
  type: 'action';
  action: NavigationAction;
  state: NavigationState | undefined;
  stack: string | undefined;
};

type EventData = {
  type: 'event';
  event: NavigationContainerEventMap['__unsafe_event__']['data'];
};

type DeepLinkData = {
  type: 'link';
  url: string;
  state: PartialState<NavigationState> | undefined;
};

type ResultData = InitData | ActionData | EventData | DeepLinkData;

export function useDevToolsBase(
  ref: React.RefObject<NavigationContainerRef<any> | null>,
  callback: (result: ResultData) => void
) {
  const lastStateRef = React.useRef<NavigationState | undefined>(undefined);
  const lastActionRef = React.useRef<
    { action: NavigationAction; stack: string | undefined } | undefined
  >(undefined);
  const callbackRef = React.useRef(callback);
  const lastResetRef = React.useRef<NavigationState | undefined>(undefined);

  React.useEffect(() => {
    callbackRef.current = callback;
  });

  const symbolicate = async (stack: string | undefined) => {
    if (stack == null) {
      return undefined;
    }

    const frames = parseErrorStack(stack).filter(
      (frame) => frame.file !== '[native code]'
    );

    const urlMatch = frames[0]?.file?.match(/^https?:\/\/.+(:\d+)?\//);

    if (!urlMatch) {
      return stack;
    }

    try {
      const url = new URL(urlMatch[0]);

      const controller = new AbortController();

      // Use a timeout instead of `AbortSignal.timeout` for older React Native versions
      setTimeout(() => controller.abort(), 10000);

      const result: StackResult = await fetch(
        `${url.protocol}//${url.host}/symbolicate`,
        {
          method: 'POST',
          body: JSON.stringify({ stack: frames }),
          signal: controller.signal,
        }
      ).then((res) => res.json());

      return result.stack
        .filter((it) => !it.collapse)
        .map(
          ({ methodName, file, lineNumber, column }) =>
            `at ${methodName} (${file}:${lineNumber}:${column})`
        )
        .join('\n');
    } catch (err) {
      // Symbolication can fail with other bundles such as vite
      // Remove entries with node_modules to reduce noise
      const lines = stack.split('\n');
      const result: string[] = [];

      for (const line of lines) {
        if (line.trim() === 'Error') {
          continue;
        }

        if (line.trim().startsWith('at ') && line.includes('/node_modules/')) {
          break;
        }

        result.push(line);
      }

      return result.join('\n');
    }
  };

  const pendingPromiseRef = React.useRef<Promise<void>>(Promise.resolve());

  const send = React.useCallback((data: ResultData) => {
    const symbolicated =
      'stack' in data && data.stack
        ? symbolicate(data.stack).catch(() => undefined)
        : undefined;

    // We need to make sure that our callbacks executed in the same order
    // So we add check if the last promise is settled before sending the next one
    pendingPromiseRef.current = pendingPromiseRef.current
      .catch(() => {
        // Ignore any errors from the last promise
      })
      .then(async () => {
        // eslint-disable-next-line promise/always-return
        if ('stack' in data && data.stack) {
          const stack = await symbolicated;

          callbackRef.current({ ...data, stack });
        } else {
          callbackRef.current(data);
        }
      });
  }, []);

  React.useEffect(() => {
    let cleaned = false;

    let timer: ReturnType<typeof setInterval>;
    let navigation: NavigationContainerRef<any> | undefined;
    let unsubscribeAction: (() => void) | undefined;
    let unsubscribeState: (() => void) | undefined;
    let unsubscribeEvent: (() => void) | undefined;
    let unsubscribeDeepLink: (() => void) | undefined;

    const initialize = async () => {
      if (!ref.current) {
        // If the navigation object isn't ready yet, wait for it
        await new Promise<void>((resolve) => {
          timer = setInterval(() => {
            if (ref.current) {
              resolve();
              clearInterval(timer);

              const state = ref.current.getRootState();

              lastStateRef.current = state;
              send({ type: 'init', state });
            }
          }, 100);
        });
      }

      if (cleaned) {
        return;
      }

      if (!ref.current) {
        return;
      }

      navigation = ref.current;

      unsubscribeAction = navigation.addListener('__unsafe_action__', (e) => {
        const action = e.data.action;

        if (e.data.noop) {
          // Even if the state didn't change, it's useful to show the action
          send({
            type: 'action',
            action,
            state: lastStateRef.current,
            stack: e.data.stack,
          });
        } else {
          lastActionRef.current = e.data;
        }
      });

      unsubscribeEvent = navigation.addListener('__unsafe_event__', (e) => {
        send({
          type: 'event',
          event: e.data,
        });
      });

      unsubscribeState = navigation.addListener('state', (e) => {
        // Don't show the action in dev tools if the state is what we sent to reset earlier
        if (
          lastResetRef.current &&
          deepEqual(lastResetRef.current, e.data.state)
        ) {
          lastStateRef.current = undefined;
          return;
        }

        const state = navigation?.getRootState();
        const lastState = lastStateRef.current;
        const lastChange = lastActionRef.current;

        lastActionRef.current = undefined;
        lastStateRef.current = state;

        // If we don't have an action and the state didn't change, then it's probably extraneous
        if (lastChange === undefined && deepEqual(state, lastState)) {
          return;
        }

        send({
          type: 'action',
          action: lastChange ? lastChange.action : { type: '@@UNKNOWN' },
          state,
          stack: lastChange?.stack,
        });
      });

      // This is set in NavigationContainer
      // Using @ts-expect-error results in error in IDE, so using `any` for now
      const listeners = (globalThis as any).REACT_NAVIGATION_DEVTOOLS?.get(
        navigation
      )?.listeners;

      listeners?.add(send);

      unsubscribeDeepLink = () => {
        listeners?.delete(send);
      };
    };

    initialize();

    return () => {
      cleaned = true;

      unsubscribeAction?.();
      unsubscribeEvent?.();
      unsubscribeState?.();
      unsubscribeDeepLink?.();
      clearInterval(timer);
    };
  }, [ref, send]);

  const resetRoot = React.useCallback(
    (state: NavigationState) => {
      if (ref.current) {
        lastResetRef.current = state;
        ref.current.resetRoot(state);
      }
    },
    [ref]
  );

  return { resetRoot };
}
