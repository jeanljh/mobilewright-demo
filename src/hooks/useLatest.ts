import { useRef } from 'react';

/** A ref that always holds the latest value, for handlers that are created only once. */
export function useLatest<T>(value: T) {
  const ref = useRef(value);
  ref.current = value;
  return ref;
}
