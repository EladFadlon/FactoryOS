/**
 * Business rules of the factory that the dashboard mentions in its texts.
 * They mirror config/factory.yaml; the backend is what really enforces them.
 */

/** Purchases above this cost wait for the manager (agents.human_approval_threshold). */
export const APPROVAL_THRESHOLD_ILS = 20_000;
