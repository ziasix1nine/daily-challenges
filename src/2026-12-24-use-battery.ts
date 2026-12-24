/**
 * Custom React hook to access the Battery Status API.
 * Provides real-time battery level, charging state, and time estimates.
 *
 * @returns Object with battery information and loading/error states.
 *
 * @example
 * function BatteryIndicator() {
 *   const { level, charging, chargingTime, dischargingTime, supported, error } = useBattery();
 *
 *   if (!supported) return <div>Battery API not supported</div>;
 *   if (error) return <div>Error: {error.message}</div>;
 *
 *   return (
 *     <div>
 *       Level: {Math.round((level ?? 0) * 100)}% 
 *       {charging ? '(Charging)' : ''}
 *     </div>
 *   );
 * }
 */
import { useEffect, useState } from 'react';

interface BatteryManager extends EventTarget {
  charging: boolean;
  chargingTime: number;
  dischargingTime: number;
  level: number;
  addEventListener(
    type: 'chargingchange' | 'chargingtimechange' | 'dischargingtimechange' | 'levelchange',
    listener: EventListenerOrEventListenerObject
  ): void;
  removeEventListener(
    type: 'chargingchange' | 'chargingtimechange' | 'dischargingtimechange' | 'levelchange',
    listener: EventListenerOrEventListenerObject
  ): void;
}

interface NavigatorWithBattery extends Navigator {
  getBattery?: () => Promise<BatteryManager>;
}

interface BatteryState {
  supported: boolean;
  level: number | null;
  charging: boolean | null;
  chargingTime: number | null;
  dischargingTime: number | null;
  error: Error | null;
}

export function useBattery(): BatteryState {
  const [state, setState] = useState<BatteryState>({
    supported: typeof navigator !== 'undefined' && 'getBattery' in navigator,
    level: null,
    charging: null,
    chargingTime: null,
    dischargingTime: null,
    error: null,
  });

  useEffect(() => {
    if (!state.supported) return;

    let battery: BatteryManager | null = null;
    let cancelled = false;

    const updateState = (bat: BatteryManager) => {
      if (cancelled) return;
      setState((prev) => ({
        ...prev,
        level: bat.level,
        charging: bat.charging,
        chargingTime: bat.chargingTime,
        dischargingTime: bat.dischargingTime,
        error: null,
      }));
    };

    const handleChange = () => {
      if (battery) updateState(battery);
    };

    (navigator as NavigatorWithBattery)
      .getBattery?.()
      .then((bat) => {
        if (cancelled) return;
        battery = bat;
        updateState(bat);

        bat.addEventListener('levelchange', handleChange);
        bat.addEventListener('chargingchange', handleChange);
        bat.addEventListener('chargingtimechange', handleChange);
        bat.addEventListener('dischargingtimechange', handleChange);
      })
      .catch((err: Error) => {
        if (cancelled) return;
        setState((prev) => ({ ...prev, error: err }));
      });

    return () => {
      cancelled = true;
      if (battery) {
        battery.removeEventListener('levelchange', handleChange);
        battery.removeEventListener('chargingchange', handleChange);
        battery.removeEventListener('chargingtimechange', handleChange);
        battery.removeEventListener('dischargingtimechange', handleChange);
      }
    };
  }, [state.supported]);

  return state;
}

// Usage example:
// import { useBattery } from './use-battery';
// const battery = useBattery();
