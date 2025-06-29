/**
 * @file index.ts - UI components barrel export
 * @description Export all UI components from a single location
 */

// Layout components
export { ScreenContainer } from './layout/ScreenContainer';
export { SwipeableScreens, SwipeableScreensWithRef } from './layout/SwipeableScreens';
export type { SwipeableScreensRef } from './layout/SwipeableScreens';
export { PageIndicator } from './layout/PageIndicator';
export { CollapsibleMenu } from './layout/CollapsibleMenu';

// Navigation components
export { SwipeHint } from './navigation/SwipeHint';
export { HeaderBar } from './navigation/HeaderBar';
export { FloatingActionButton } from './navigation/FloatingActionButton';

// Card components
export { MessageCard } from './cards/MessageCard';
export { GroupCard } from './cards/GroupCard';
export { StoryRing } from './cards/StoryRing';
export { EmptyState } from './cards/EmptyState';

// Input components
export { ThemedButton } from './inputs/ThemedButton';
export { ThemedInput } from './inputs/ThemedInput';
export { SearchBar } from './inputs/SearchBar';
export { InviteCodeInput } from './inputs/InviteCodeInput';

// Status components
export { LoadingIndicator } from './status/LoadingIndicator';
export { NotificationBadge } from './status/NotificationBadge';
export { OnlineIndicator } from './status/OnlineIndicator';
export { TimerDisplay } from './status/TimerDisplay';

// Media components
export { PhotoThumbnail } from './media/PhotoThumbnail';
export { OCRBadge } from './media/OCRBadge';
export { MediaOverlay, OverlayText } from './media/MediaOverlay';
export { PhotoViewerOverlay } from './media/PhotoViewerOverlay';

// Feedback
export { Toast } from './Toast';

// Legacy (for backwards compatibility)
export { LoadingSpinner } from './LoadingSpinner'; 