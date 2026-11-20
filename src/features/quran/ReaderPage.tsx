import { useParams } from 'react-router-dom';
import PagePlaceholder from '@/components/PagePlaceholder';

export default function ReaderPage() {
  const { surahId } = useParams();
  return <PagePlaceholder title={`Surah ${surahId}`} />;
}
