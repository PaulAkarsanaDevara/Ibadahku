import Select, { type ClassNamesConfig } from 'react-select';

export interface OpsiPilihan {
  value: string;
  label: string;
}

interface Props {
  opsi: OpsiPilihan[];
  value: string;
  onChange: (value: string) => void;
  label: string;
  bisaCari?: boolean;
  className?: string;
}

const kelas: ClassNamesConfig<OpsiPilihan, false> = {
  control: ({ isFocused }) =>
    `min-h-[44px] rounded-md border bg-transparent px-3 text-sm ${
      isFocused ? 'border-brand-600' : 'border-stone-300 dark:border-neutral-700'
    }`,
  valueContainer: () => 'gap-1',
  singleValue: () => 'truncate',
  placeholder: () => 'text-stone-400',
  input: () => 'text-base',
  indicatorsContainer: () => 'text-stone-400',
  dropdownIndicator: () => 'p-1',
  menu: () =>
    'mt-1 overflow-hidden rounded-md border border-stone-300 bg-paper shadow-lg dark:border-neutral-700 dark:bg-night',
  menuList: () => 'max-h-64',
  option: ({ isSelected, isFocused }) =>
    `min-h-[44px] cursor-pointer px-3 py-3 text-sm ${
      isSelected
        ? 'bg-brand-600 text-white'
        : isFocused
          ? 'bg-stone-200/70 dark:bg-neutral-800'
          : ''
    }`,
  noOptionsMessage: () => 'p-3 text-sm text-stone-500',
};

export default function Pilihan({
  opsi,
  value,
  onChange,
  label,
  bisaCari = false,
  className,
}: Props) {
  return (
    <Select<OpsiPilihan, false>
      aria-label={label}
      unstyled
      className={className}
      classNames={kelas}
      options={opsi}
      value={opsi.find((o) => o.value === value) ?? null}
      onChange={(o) => o && onChange(o.value)}
      isSearchable={bisaCari}
      isClearable={false}
      menuPortalTarget={document.body}
      menuPlacement="auto"
      styles={{ menuPortal: (base) => ({ ...base, zIndex: 60 }) }}
      noOptionsMessage={() => 'Tidak ditemukan'}
    />
  );
}
