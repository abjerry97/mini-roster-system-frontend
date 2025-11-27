import React from 'react'
import { UserRole } from '../types'
import { ShieldCheckIcon, UserIcon } from 'lucide-react'
interface RoleToggleProps {
  currentRole: UserRole
  onRoleChange: (role: UserRole) => void
}
export function RoleToggle({ currentRole, onRoleChange }: RoleToggleProps) {
  return (
    <div className="flex items-center gap-2 bg-gray-100 rounded-lg p-1">
      <button
        onClick={() => onRoleChange('USER')}
        className={`flex items-center gap-2 px-4 py-2 rounded-md transition-colors ${currentRole === 'USER' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-600 hover:text-gray-900'}`}
      >
        <UserIcon className="w-4 h-4" />
        <span className="text-sm font-medium">User View</span>
      </button>
      <button
        onClick={() => onRoleChange('ADMIN')}
        className={`flex items-center gap-2 px-4 py-2 rounded-md transition-colors ${currentRole === 'ADMIN' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-600 hover:text-gray-900'}`}
      >
        <ShieldCheckIcon className="w-4 h-4" />
        <span className="text-sm font-medium">Admin View</span>
      </button>
    </div>
  )
}
