/**
 * @file index.ts - Main TypeScript type definitions
 * @description Central export point for all TypeScript types and interfaces
 * @module types
 */

// Type definitions will be added as needed throughout development

// User types
export interface User {
  id: string;
  email: string;
  username: string;
  display_name?: string;
}

// Message types
export interface Message {
  id: string;
  sender_id: string;
  content_type: 'photo' | 'video' | 'text';
  message_mode: 'study' | 'social';
  // Additional properties will be added
}

// Group types
export interface Group {
  id: string;
  name: string;
  course_code: string;
  // Additional properties will be added
}
