import FocusPlayPage from '@/components/FocusPlayPage';

interface PlayPageProps {
  searchParams: Promise<{ topic?: string; count?: string }>;
}

export default async function PlayPage({ searchParams }: PlayPageProps) {
  const params = await searchParams;
  return <FocusPlayPage initialTopic={params.topic} initialCount={params.count} />;
}
