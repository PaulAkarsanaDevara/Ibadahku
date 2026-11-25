export const KUNCI_ONBOARDING = 'onboardingSelesai';

export const onboardingSelesai = () =>
  localStorage.getItem(KUNCI_ONBOARDING) === '1' || localStorage.getItem('lokasi') !== null;
