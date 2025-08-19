import {
  tapMemo,
  tapEffect,
  ResourceElement,
  resource,
  createResource,
} from "@assistant-ui/tap";

export type Unsubscribe = () => void;

export interface Store<TState, TActions = unknown> {
  getState(): TState;
  subscribe(listener: () => void): Unsubscribe;
  actions: TActions;
}

type StoreResult<TState, TActions> = {
  state: TState;
  actions: TActions;
};

/**
 * Higher-order function that transforms a ResourceElementConstructor into a store-type ResourceElementConstructor.
 * Similar to HOCs (Higher-Order Components), this wraps any resource to provide store functionality.
 *
 * @param el - A ResourceElementConstructor that returns { state, actions }
 * @returns A ResourceElementConstructor that returns a Store interface with getState(), subscribe(), and actions
 */
export const asStore = resource(
  <TState, TActions, TProps>(
    element: ResourceElement<StoreResult<TState, TActions>, TProps>,
  ): Store<TState, TActions> => {
    const resource = tapMemo(() => createResource(element), [element.type]);
    tapEffect(() => {
      resource.updateInput(element.props);
    });

    return tapMemo<Store<TState, TActions>>(() => {
      return {
        getState: () => resource.getState().state,
        subscribe: (callback) => {
          return resource.subscribe(callback);
        },
        actions: resource.getState().actions,
      };
    }, [resource]);
  },
);
