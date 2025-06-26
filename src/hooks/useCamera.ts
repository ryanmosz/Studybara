/**
 * @file useCamera.ts
 * @description React hook that wraps Expo Camera permission flow, providing convenient helpers
 *               and ensuring no deprecated APIs are used (compatible with Expo SDK 53).
 * @module hooks
 */

import { useCallback } from 'react';
import {
  PermissionStatus,
  useCameraPermissions,
} from 'expo-camera';

/**
 * Shape of the object returned by {@link useCamera}.
 */
export interface UseCameraResponse {
  /** Current camera permission status. */
  status: PermissionStatus;
  /** `true` when the permission status is `granted`. */
  isGranted: boolean;
  /** `true` when the permission status is `denied`. */
  isDenied: boolean;
  /**
   * Initiates the permission request flow.
   * @returns A promise that resolves to `true` if permission is granted after the request.
   */
  requestPermission: () => Promise<boolean>;
}

/**
 * React hook that exposes camera permission state and helper utilities. It leverages the
 * `useCameraPermissions` hook from `expo-camera`, which is the recommended API for Expo SDK 53.
 *
 * @example
 * ```tsx
 * const CameraAwareComponent = () => {
 *   const { isGranted, requestPermission } = useCamera();
 *
 *   useEffect(() => {
 *     if (!isGranted) {
 *       requestPermission();
 *     }
 *   }, [isGranted, requestPermission]);
 *
 *   if (!isGranted) {
 *     return <Text>Camera access is required.</Text>;
 *   }
 *
 *   return <Camera style={{ flex: 1 }} />;
 * };
 * ```
 */
export const useCamera = (): UseCameraResponse => {
  const [permission, requestPermissionNative] = useCameraPermissions();

  /**
   * Proxy that awaits the native permission request and returns a simple boolean.
   */
  const requestPermission = useCallback(async (): Promise<boolean> => {
    // Use the hook's request function
    const result = await requestPermissionNative();
    return result.granted;
  }, [requestPermissionNative]);

  const status = permission?.status ?? 'undetermined';

  return {
    status,
    isGranted: status === 'granted',
    isDenied: status === 'denied',
    requestPermission,
  };
}; 