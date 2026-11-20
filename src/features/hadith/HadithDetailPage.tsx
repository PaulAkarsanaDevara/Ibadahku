import { useParams } from 'react-router-dom';
import PagePlaceholder from '@/components/PagePlaceholder';

export default function HadithDetailPage() {
  const { kitabId, nomor } = useParams();
  return <PagePlaceholder title={`${kitabId} No. ${nomor}`} />;
}
