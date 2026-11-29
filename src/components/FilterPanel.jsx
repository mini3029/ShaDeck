import { COSTS, MAX_COST_BUTTON, RARITIES, SETS, TYPES } from '../constants'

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

export default function FilterPanel({ id, filters, onChange, open }) {
  const set = (key, value) => onChange({ ...filters, [key]: value })

  return (
    <aside id={id} className={`filter-panel${open ? ' is-open' : ''}`} aria-label="카드 필터">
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
        onToggle={(id) => set('types', toggle(filters.types, id))}
      />

      <ChipGroup
        legend="레어도"
        options={RARITIES}
        selected={filters.rarities}
        onToggle={(id) => set('rarities', toggle(filters.rarities, id))}
        className="rarity-group"
      />

      <ChipGroup
        legend="카드팩"
        options={SETS}
        selected={filters.sets}
        onToggle={(id) => set('sets', toggle(filters.sets, id))}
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
