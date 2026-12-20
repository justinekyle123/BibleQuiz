import AppShell from '@/components/AppShell';
import type { AppView } from '@/lib/types';

const APP_VIEWS: AppView[] = ['play', 'daily', 'leaderboard', 'character'];

interface HomePageProps {
  searchParams: Promise<{ view?: string | string[] }>;
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const params = await searchParams;
  const rawView = Array.isArray(params.view) ? params.view[0] : params.view;
  const initialView = APP_VIEWS.find((view) => view === rawView) ?? 'play';
  return <AppShell initialView={initialView} />;
}
