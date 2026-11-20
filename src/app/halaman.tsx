import loadable from '@loadable/component';
import Loader from '@/components/Loader';

export const halaman = <Props extends object>(
  muat: () => Promise<{ default: React.ComponentType<Props> }>,
) => loadable(muat, { fallback: <Loader /> });
