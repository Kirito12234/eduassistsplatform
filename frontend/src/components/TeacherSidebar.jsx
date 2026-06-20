import { roleSidebarContent } from '../data/sidebarNavigation.js'
import RoleSidebar from './RoleSidebar.jsx'

function TeacherSidebar(props) {
  return <RoleSidebar content={roleSidebarContent.teacher} {...props} />
}

export default TeacherSidebar
