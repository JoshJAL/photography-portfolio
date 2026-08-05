export const RACK_FOCUS_TRANSITION_TYPE = 'rack-focus';

export interface RouteTransitionChange {
  pathChanged: boolean;
}

export function selectRouteTransitionTypes({ pathChanged }: RouteTransitionChange): string[] | false {
  return pathChanged ? [RACK_FOCUS_TRANSITION_TYPE] : false;
}

export function selectBrowserRouteTransitionTypes(change: RouteTransitionChange): string[] | false {
  if (typeof document === 'undefined' || document.visibilityState !== 'visible' || !document.hasFocus()) {
    return false;
  }

  return selectRouteTransitionTypes(change);
}
