import { useNavigate } from 'react-router-dom'

import StatePanel from '../components/StatePanel.jsx'

function NotFoundPage() {
  const navigate = useNavigate()

  return (
    <StatePanel
      title="Route not found"
      description="The requested page is outside the mock EduAssist route map. Use the navigation to return to the public site or dashboard."
      actionLabel="Back to home"
      onAction={() => navigate('/')}
    />
  )
}

export default NotFoundPage
