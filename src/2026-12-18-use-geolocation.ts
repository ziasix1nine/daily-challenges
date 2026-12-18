import { useState, useEffect, useCallback } from 'react';

export interface GeolocationState {
  loading: boolean;
  accuracy: number | null;
  altitude: number | null;
  altitudeAccuracy: number | null;
  heading: number | null;
  latitude: number | null;
  longitude: number | null;
  speed: number | null;
  timestamp: number | null;
  error: GeolocationPositionError | null;
}

const defaultState: GeolocationState = {
  loading: true,
  accuracy: null,
  altitude: null,
  altitudeAccuracy: null,
  heading: null,
  latitude: null,
  longitude: null,
  speed: null,
  timestamp: null,
  error: null,
};

/**
 * React hook that tracks the user's current geolocation using the Geolocation API.
 * Updates whenever the position changes (or on demand if watch is false).
 *
 * @param options - Geolocation options (enableHighAccuracy, timeout, maximumAge)
 * @param watch - Whether to continuously watch position (default: true)
 * @returns Current geolocation state
 *
 * @example
 * const { latitude, longitude, error, loading } = useGeolocation();
 * if (loading) return <p>Loading...</p>;
 * if (error) return <p>Error: {error.message}</p>;
 * return <p>Lat: {latitude}, Lng: {longitude}</p>;
 */
export function useGeolocation(
  options: PositionOptions = {},
  watch = true
): GeolocationState {
  const [state, setState] = useState<GeolocationState>(defaultState);

  const onSuccess = useCallback((position: GeolocationPosition) => {
    setState({
      loading: false,
      accuracy: position.coords.accuracy,
      altitude: position.coords.altitude,
      altitudeAccuracy: position.coords.altitudeAccuracy,
      heading: position.coords.heading,
      latitude: position.coords.latitude,
      longitude: position.coords.longitude,
      speed: position.coords.speed,
      timestamp: position.timestamp,
      error: null,
    });
  }, []);

  const onError = useCallback((error: GeolocationPositionError) => {
    setState((prev) => ({
      ...prev,
      loading: false,
      error,
    }));
  }, []);

  useEffect(() => {
    if (!navigator.geolocation) {
      setState((prev) => ({
        ...prev,
        loading: false,
        error: {
          code: 0,
          message: 'Geolocation is not supported',
          PERMISSION_DENIED: 1,
          POSITION_UNAVAILABLE: 2,
          TIMEOUT: 3,
        } as GeolocationPositionError,
      }));
      return;
    }

    if (watch) {
      const id = navigator.geolocation.watchPosition(onSuccess, onError, options);
      return () => navigator.geolocation.clearWatch(id);
    } else {
      navigator.geolocation.getCurrentPosition(onSuccess, onError, options);
    }
  }, [options, watch, onSuccess, onError]);

  return state;
}

// Usage example:
// function LocationDisplay() {
//   const { latitude, longitude, loading, error } = useGeolocation({ enableHighAccuracy: true });
//   if (loading) return <div>Getting location...</div>;
//   if (error) return <div>Error: {error.message}</div>;
//   return <div>You are at {latitude}, {longitude}</div>;
// }
