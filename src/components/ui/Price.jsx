import { useLocale } from '../../context/LocaleContext';

export default function Price({ amount, prefix, className = '' }) {
  const { format } = useLocale();
  return (
    <span className={`tabular-nums ${className}`}>
      {prefix && <span className="mr-1 font-normal text-muted">{prefix}</span>}
      {format(amount)}
    </span>
  );
}
