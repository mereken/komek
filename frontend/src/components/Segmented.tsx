interface Option<T extends string> {
  value: T;
  label: string;
  badge?: number; // "N need attention in this tab"
}

interface Props<T extends string> {
  options: Option<T>[];
  value: T;
  onChange: (v: T) => void;
}

export default function Segmented<T extends string>({ options, value, onChange }: Props<T>) {
  return (
    <div className="seg">
      {options.map((o) => (
        <button key={o.value} type="button" className={o.value === value ? 'on' : ''}
                onClick={() => onChange(o.value)}>
          {o.label}
          {!!o.badge && o.badge > 0 && <span className="seg-badge" aria-label={`Новых: ${o.badge}`}>{o.badge > 9 ? '9+' : o.badge}</span>}
        </button>
      ))}
    </div>
  );
}
