import { describe, expect, it, vi } from 'vitest';

import {
  RACK_FOCUS_TRANSITION_TYPE,
  selectBrowserRouteTransitionTypes,
  selectRouteTransitionTypes
} from './navigationTransitions';

describe('selectRouteTransitionTypes', () => {
  it('selects rack focus for a pathname change', () => {
    expect(selectRouteTransitionTypes({ pathChanged: true })).toEqual([RACK_FOCUS_TRANSITION_TYPE]);
  });

  it('skips transitions for search- and hash-only changes', () => {
    expect(selectRouteTransitionTypes({ pathChanged: false })).toBe(false);
  });
});

describe('selectBrowserRouteTransitionTypes', () => {
  it('uses rack focus for a focused, visible document', () => {
    vi.spyOn(document, 'hasFocus').mockReturnValue(true);

    expect(selectBrowserRouteTransitionTypes({ pathChanged: true })).toEqual([RACK_FOCUS_TRANSITION_TYPE]);
  });

  it('skips the transition when the document cannot present it', () => {
    vi.spyOn(document, 'hasFocus').mockReturnValue(false);

    expect(selectBrowserRouteTransitionTypes({ pathChanged: true })).toBe(false);
  });
});
