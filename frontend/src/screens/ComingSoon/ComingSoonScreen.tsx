import { ScreenHeader } from '../../components/ui/ScreenHeader';

/** Temporary screen for routes that are not built yet. Removed when the real screens land. */
export function ComingSoonScreen({ title }: { title: string }) {
  return <ScreenHeader title={title} description="This screen is not built yet." />;
}
