import { CLASSES, COSTS, MAX_COST_BUTTON, RARITIES, TYPES } from '../constants'
import { isPresetActive, togglePreset } from '../lib/setGroups'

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

// 카드팩: 맨 위 단축 버튼(전체 / 로테이션)으로 묶음을 한 번에 선택·해제,
// 그 아래 로테이션 / 로테이션 외 묶음 (제목은 구분용)
function SetGroups({ groups, selected, onChange }) {
  const sections = [
    { key: 'rotation', label: '로테이션', sets: groups.rotation },
    { key: 'unlimited', label: '로테이션 외', sets: groups.unlimited },
  ].filter((section) => section.sets.length > 0)

  const rotationIds = groups.rotation.map((s) => s.id)
  const presets = [
    { key: 'all', label: '전체', ids: [...rotationIds, ...groups.unlimited.map((s) => s.id)] },
    { key: 'rotation', label: '로테이션', ids: rotationIds },
  ]

  return (
    <fieldset className="filter-group set-group">
      <legend>카드팩</legend>
      <div className="chips format-chips">
        {presets.map((preset) => (
          <button
            key={preset.key}
            type="button"
            className="chip"
            aria-pressed={isPresetActive(selected, preset.ids)}
            onClick={() => onChange(togglePreset(selected, preset.ids))}
          >
            {preset.label}
          </button>
        ))}
      </div>
      {sections.map((section) => (
        <div key={section.key} className="set-section">
          <p className="set-section-title">{section.label}</p>
          <div className="chips">
            {section.sets.map((opt) => (
              <button
                key={opt.id}
                type="button"
                className="chip"
                aria-pressed={selected.includes(opt.id)}
                onClick={() => onChange(toggle(selected, opt.id))}
              >
                {opt.name}
              </button>
            ))}
          </div>
        </div>
      ))}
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

export default function FilterPanel({ id, filters, onChange, open, setGroups }) {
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

      <ChipGroup
        legend="레어도"
        options={RARITIES}
        selected={filters.rarities}
        onToggle={(v) => set('rarities', toggle(filters.rarities, v))}
      />

      <SetGroups
        groups={setGroups}
        selected={filters.sets}
        onChange={(sets) => set('sets', sets)}
      />
    </aside>
  )
}
