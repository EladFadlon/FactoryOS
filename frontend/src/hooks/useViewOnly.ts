import { useSearchParams } from 'react-router';

/**
 * True when the page was opened with `?view=1`.
 * In view-only mode the dashboard hides everything that changes data
 * (for example Approve / Reject). The crisis button stays.
 */
export function useViewOnly(): boolean {
  const [searchParams] = useSearchParams();
  return searchParams.get('view') === '1';
}
