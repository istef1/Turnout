import Icon from './Icon';

// Bifă vizuală peste un input type="checkbox" real, deci funcționează și din tastatură.
export default function Checkbox({ label, checked, onChange, disabled = false }) {
  return (
    <label className={`flex items-start gap-3 text-sm leading-5 ${disabled ? 'cursor-not-allowed' : 'cursor-pointer'}`}>
      <input type="checkbox" className="peer sr-only" checked={checked} onChange={onChange} disabled={disabled} />
      <span
        className={`mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-md border-2 border-ink peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand ${checked ? 'bg-brand text-white' : 'bg-white'}`}
      >
        {checked && <Icon name="check" size={16} />}
      </span>
      <span>{label}</span>
    </label>
  );
}
