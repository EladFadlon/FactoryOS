import { createContext, useContext } from 'react';
import type { ApprovalAnswer, CrisisKind } from '../types';
import type { FactoryData } from './factoryReducer';

/** What every component can read (and do) through `useFactory()`. */
export interface FactoryContextValue extends FactoryData {
  triggerCrisis: (kind: CrisisKind) => Promise<void>;
  /** Approves or rejects a purchase that waits for the manager. */
  answerApproval: (purchaseId: string, answer: ApprovalAnswer) => Promise<void>;
}

export const FactoryContext = createContext<FactoryContextValue | null>(null);

/** Gives a component the current factory data. Must be used inside <FactoryProvider>. */
export function useFactory(): FactoryContextValue {
  const value = useContext(FactoryContext);
  if (value === null) {
    throw new Error('useFactory() must be used inside <FactoryProvider>');
  }
  return value;
}
