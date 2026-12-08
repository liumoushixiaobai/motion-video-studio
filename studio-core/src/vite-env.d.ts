/// <reference types="vite/client" />

declare module 'virtual:project-custom-scenes' {
  import type React from 'react';

  export const PROJECT_DIR: string;
  export const CUSTOM_SCENE_LOADERS: Record<
    string,
    () => Promise<{ default?: React.ComponentType<any>; [key: string]: any }>
  >;
  export const CUSTOM_SCENE_LIST: Array<{
    key: string;
    name: string;
    relPath: string;
  }>;
}


