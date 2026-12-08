import type { PluginOption } from 'vite';

export const STUDIO_ROOT: string;
export const WORKSPACE_ROOT: string;
export const ASSETS_ROOT: string;
export const KIT_ROOT: string;
export function createStudioVitePlugins(options?: { projectDir?: string }): PluginOption[];
