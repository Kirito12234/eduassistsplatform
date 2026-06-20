import { roleSidebarContent } from '../data/sidebarNavigation.js'
import RoleSidebar from './RoleSidebar.jsx'

function AdminSidebar(props) {
  return <RoleSidebar content={roleSidebarContent.admin} {...props} />
}

export default AdminSidebar
