import AppCard from './ui/AppCard.jsx'
import Button from './ui/Button.jsx'

function StatePanel({ title, description, actionLabel, onAction }) {
  return (
    <AppCard
      className="flex min-h-[280px] flex-col justify-center"
      eyebrow="Frontend state"
      title={title}
      description={description}
    >
      {actionLabel && onAction ? (
        <Button className="mt-2 self-start" onClick={onAction}>
          {actionLabel}
        </Button>
      ) : null}
    </AppCard>
  )
}

export default StatePanel
