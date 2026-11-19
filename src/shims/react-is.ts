import React from 'react';

const REACT_FRAGMENT_TYPE = Symbol.for('react.fragment');
const REACT_ELEMENT_TYPE = Symbol.for('react.transitional.element');
const FALLBACK_ELEMENT_TYPE = Symbol.for('react.element');

export function isFragment(object: any): boolean {
  return object?.type === React.Fragment || object?.type === REACT_FRAGMENT_TYPE || object === React.Fragment;
}

export function isElement(object: any): boolean {
  return (
    typeof object === 'object' &&
    object !== null &&
    (object.$$typeof === REACT_ELEMENT_TYPE || object.$$typeof === FALLBACK_ELEMENT_TYPE)
  );
}

export function isValidElementType(type: any): boolean {
  return (
    typeof type === 'string' ||
    typeof type === 'function' ||
    type === React.Fragment ||
    (typeof type === 'object' && type !== null)
  );
}

export function typeOf(object: any) {
  if (typeof object === 'object' && object !== null) {
    return object.$$typeof;
  }
  return undefined;
}

export const Fragment = React.Fragment;

export default {
  isFragment,
  isElement,
  isValidElementType,
  typeOf,
  Fragment,
};
