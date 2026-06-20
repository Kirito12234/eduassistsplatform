import { roleSidebarContent } from '../data/sidebarNavigation.js'
import RoleSidebar from './RoleSidebar.jsx'

function StudentSidebar(props) {
  return <RoleSidebar content={roleSidebarContent.student} {...props} />
}

export default StudentSidebar
