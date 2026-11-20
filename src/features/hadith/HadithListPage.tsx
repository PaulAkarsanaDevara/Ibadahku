import { useParams } from 'react-router-dom';
import PagePlaceholder from '@/components/PagePlaceholder';

export default function HadithListPage() {
  const { kitabId } = useParams();
  return <PagePlaceholder title={`Kitab ${kitabId}`} />;
}
