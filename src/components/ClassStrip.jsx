import { CLASSES } from '../constants'

export default function ClassStrip({ selected, onChange }) {
  const toggle = (id) =>
    onChange(selected.includes(id) ? selected.filter((v) => v !== id) : [...selected, id])

  return (
    <nav className="class-strip" aria-label="클래스">
      {CLASSES.map((cls) => (
        <button
          key={cls.id}
          type="button"
          className="class-tab"
          style={{ '--class-color': cls.color }}
          aria-pressed={selected.includes(cls.id)}
          onClick={() => toggle(cls.id)}
        >
          {cls.name}
        </button>
      ))}
    </nav>
  )
}
