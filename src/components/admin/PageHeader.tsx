import { ReactNode } from 'react'

type Props = {
  title: string
  description?: string
  actions?: ReactNode
  eyebrow?: string
}

export default function PageHeader({ title, description, actions, eyebrow }: Props) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-5 mb-8">
      <div>
        {eyebrow && <div className="label mb-2">{eyebrow}</div>}
        <h1 className="font-display text-3xl lg:text-4xl">{title}</h1>
        {description && (
          <p className="text-ink-600 mt-2 max-w-2xl">{description}</p>
        )}
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  )
}
