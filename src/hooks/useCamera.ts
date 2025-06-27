/**
 * @file useCamera.ts
 * @description React hook that wraps Expo Camera and MediaLibrary permission flow, providing convenient helpers
 *               and ensuring no deprecated APIs are used (compatible with Expo SDK 53).
 * @module hooks
 */

import { useState, useEffect, useCallback } from 'react';
import {
  PermissionStatus,
  useCameraPermissions,
} from 'expo-camera';
import * as MediaLibrary from 'expo-media-library';

/**
 * Shape of the object returned by {@link useCamera}.
 */
export interface UseCameraResponse {
  /** Current camera permission status. */
  status: PermissionStatus;
  /** Current media library permission status. */
  mediaLibraryStatus: PermissionStatus;
  /** `true` when both camera and media library permissions are granted. */
  isGranted: boolean;
  /** `true` when either permission is denied. */
  isDenied: boolean;
  /** `true` when permissions are still being loaded. */
  isLoading: boolean;
  /**
   * Initiates the permission request flow for both camera and media library.
   * @returns A promise that resolves to `true` if both permissions are granted after the request.
   */
  requestPermission: () => Promise<boolean>;
}

/**
 * React hook that exposes camera and media library permission state and helper utilities. 
 * It leverages the `useCameraPermissions` hook from `expo-camera` and MediaLibrary permissions,
 * which are the recommended APIs for Expo SDK 53.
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
 *     return <Text>Camera and photo library access are required.</Text>;
 *   }
 *
 *   return <Camera style={{ flex: 1 }} />;
 * };
 * ```
 */
export const useCamera = (): UseCameraResponse => {
  const [cameraPermission, requestCameraPermission] = useCameraPermissions();
  const [mediaLibraryStatus, setMediaLibraryStatus] = useState<PermissionStatus>('undetermined');
  const [isCheckingMediaLibrary, setIsCheckingMediaLibrary] = useState(true);

  // Check media library permissions on mount
  useEffect(() => {
    (async () => {
      const { status } = await MediaLibrary.getPermissionsAsync();
      setMediaLibraryStatus(status);
      setIsCheckingMediaLibrary(false);
    })();
  }, []);

  /**
   * Request both camera and media library permissions together
   */
  const requestPermission = useCallback(async (): Promise<boolean> => {
    console.log('useCamera: Requesting both camera and media library permissions...');
    
    // Request both permissions in parallel
    const [cameraResult, mediaResult] = await Promise.all([
      requestCameraPermission(),
      MediaLibrary.requestPermissionsAsync()
    ]);
    
    console.log('useCamera: Camera permission result:', cameraResult);
    console.log('useCamera: Media library permission result:', mediaResult);
    
    // Update media library status
    setMediaLibraryStatus(mediaResult.status);
    
    return cameraResult.granted && mediaResult.granted;
  }, [requestCameraPermission]);

  const cameraStatus = cameraPermission?.status ?? 'undetermined';
  const isLoading = cameraPermission === null || isCheckingMediaLibrary;
  
  // Both permissions must be granted
  const isGranted = cameraStatus === 'granted' && mediaLibraryStatus === 'granted';
  const isDenied = cameraStatus === 'denied' || mediaLibraryStatus === 'denied';

  console.log('useCamera: Camera status:', cameraStatus, 'Media library status:', mediaLibraryStatus);

  return {
    status: cameraStatus,
    mediaLibraryStatus,
    isGranted,
    isDenied,
    isLoading,
    requestPermission,
  };
}; 