import { CLASSES, COSTS, MAX_COST_BUTTON, RARITIES, SETS, TYPES } from '../constants'

const toggle = (list, value) =>
  list.includes(value) ? list.filter((v) => v !== value) : [...list, value]

function ChipGroup({ legend, options, selected, onToggle, className = '' }) {
  return (
    <fieldset className={`filter-group ${className}`}>
      <legend>{legend}</legend>
      <div className="chips">
        {options.map((opt) => (
          <button
            key={opt.id}
            type="button"
            className="chip"
            style={opt.color ? { '--chip-color': opt.color } : undefined}
            aria-pressed={selected.includes(opt.id)}
            onClick={() => onToggle(opt.id)}
          >
            {opt.name}
          </button>
        ))}
      </div>
    </fieldset>
  )
}

export function SearchBox({ value, onChange }) {
  return (
    <input
      type="search"
      className="search"
      placeholder="카드 이름이나 능력으로 검색"
      aria-label="카드 검색"
      value={value}
      onChange={(e) => onChange(e.target.value)}
    />
  )
}

export default function FilterPanel({ id, filters, onChange, open, tribes }) {
  const set = (key, value) => onChange({ ...filters, [key]: value })

  return (
    <aside id={id} className={`filter-panel${open ? ' is-open' : ''}`} aria-label="카드 필터">
      <ChipGroup
        legend="클래스"
        options={CLASSES}
        selected={filters.classes}
        onToggle={(v) => set('classes', toggle(filters.classes, v))}
        className="class-group"
      />

      <fieldset className="filter-group">
        <legend>비용</legend>
        <div className="cost-gems">
          {COSTS.map((cost) => (
            <button
              key={cost}
              type="button"
              className="cost-gem"
              aria-pressed={filters.costs.includes(cost)}
              aria-label={cost === MAX_COST_BUTTON ? '비용 10 이상' : `비용 ${cost}`}
              onClick={() => set('costs', toggle(filters.costs, cost))}
            >
              {cost === MAX_COST_BUTTON ? '10+' : cost}
            </button>
          ))}
        </div>
      </fieldset>

      <ChipGroup
        legend="종류"
        options={TYPES}
        selected={filters.types}
        onToggle={(v) => set('types', toggle(filters.types, v))}
      />

      {tribes.length > 0 && (
        <ChipGroup
          legend="종족"
          options={tribes}
          selected={filters.tribes}
          onToggle={(v) => set('tribes', toggle(filters.tribes, v))}
        />
      )}

      <ChipGroup
        legend="레어도"
        options={RARITIES}
        selected={filters.rarities}
        onToggle={(v) => set('rarities', toggle(filters.rarities, v))}
      />

      <ChipGroup
        legend="카드팩"
        options={SETS}
        selected={filters.sets}
        onToggle={(v) => set('sets', toggle(filters.sets, v))}
        className="set-group"
      />

      <label className="rotation-toggle">
        <input
          type="checkbox"
          checked={filters.rotationOnly}
          onChange={(e) => set('rotationOnly', e.target.checked)}
        />
        로테이션 카드만
      </label>
    </aside>
  )
}
