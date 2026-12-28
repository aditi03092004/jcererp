import React, { createContext, useContext } from 'react';

export type SessionBootstrapStatus =
  | 'idle'
  | 'checking'
  | 'verified'
  | 'unauthenticated'
  | 'error';

export const SessionBootstrapContext = createContext<SessionBootstrapStatus>('idle');

export const useSessionBootstrapStatus = (): SessionBootstrapStatus =>
  useContext(SessionBootstrapContext);
