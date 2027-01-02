'use client';

import { createContext, useContext, type ReactNode } from 'react';

/**
 * The tool's compact identity block (server-rendered ToolIdentity, handed to ToolWorkspace by the tool page),
 * shown by the shared file toolbar left of the file name. Null outside tool pages.
 */
export const ToolIdentityContext = createContext<ReactNode>(null);

export function useToolIdentity() {
  return useContext(ToolIdentityContext);
}
