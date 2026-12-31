export interface TopNavItem<T extends string = string> {
  readonly id: T;
  readonly label: string;
}

interface TopNavRadioProps<T extends string> {
  items: readonly TopNavItem<T>[];
  value: T;
  onChange: (value: T) => void;
  name: string;
  legend: string;
}

export function TopNavRadio<T extends string>({
  items,
  value,
  onChange,
  name,
  legend,
}: TopNavRadioProps<T>) {
  const activeIndex = Math.max(
    0,
    items.findIndex((item) => item.id === value),
  );

  return (
    <nav className="top-nav-radio" aria-label={legend}>
      <div
        className="pill-radio-container"
        role="radiogroup"
        aria-label={legend}
        style={{ '--total-options': items.length } as React.CSSProperties}
      >
        {items.map((item) => {
          const inputId = `${name}-${item.id}`;
          const checked = item.id === value;
          return (
            <div key={item.id} className="pill-option">
              <input
                type="radio"
                id={inputId}
                name={name}
                checked={checked}
                onChange={() => onChange(item.id)}
              />
              <label htmlFor={inputId}>{item.label}</label>
            </div>
          );
        })}
        <div
          className="pill-indicator"
          aria-hidden="true"
          style={{ transform: `translateX(${activeIndex * 100}%)` }}
        >
          <span />
        </div>
      </div>
    </nav>
  );
}
