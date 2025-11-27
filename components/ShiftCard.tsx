"use client"
import { Shift, User } from '../types'
import { ClockIcon, UserIcon, AlertCircleIcon } from 'lucide-react'
import { motion } from 'framer-motion'
interface ShiftCardProps {
  shift: Shift
  assignedUser?: User
  isSelected: boolean
  onClick: () => void
}
export function ShiftCard({
  shift,
  assignedUser,
  isSelected,
  onClick,
}: ShiftCardProps) {
  const statusColors = {
    open: 'border-blue-500 bg-blue-50',
    assigned: 'border-green-500 bg-green-50',
    unavailable: 'border-gray-400 bg-gray-50',
  }
  const statusBadgeColors = {
    open: 'bg-blue-100 text-blue-700',
    assigned: 'bg-green-100 text-green-700',
    unavailable: 'bg-gray-100 text-gray-700',
  }
  return (
    <motion.button
      onClick={onClick}
      className={`w-full text-left p-4 rounded-lg border-2 transition-all ${statusColors[shift.status]} ${isSelected ? 'ring-2 ring-blue-600 ring-offset-2' : 'hover:shadow-md'}`}
      whileHover={{
        scale: 1.01,
      }}
      whileTap={{
        scale: 0.99,
      }}
    >
      <div className="flex items-start justify-between mb-3">
        <div>
          <h3 className="font-semibold text-gray-900 capitalize">
            {shift.timeslot} Shift
          </h3>
          <p className="text-sm text-gray-600 mt-0.5">{shift.position}</p>
        </div>
        <span
          className={`px-2 py-1 rounded-full text-xs font-medium capitalize ${statusBadgeColors[shift.status]}`}
        >
          {shift.status}
        </span>
      </div>

      <div className="flex items-center gap-2 text-sm text-gray-600 mb-2">
        <ClockIcon className="w-4 h-4" />
        <span>
          {shift.startTime} - {shift.endTime}
        </span>
      </div>

      {shift.status === 'assigned' && assignedUser && (
        <div className="flex items-center gap-2 text-sm text-gray-700 bg-white px-3 py-2 rounded-md">
          <UserIcon className="w-4 h-4" />
          <span className="font-medium">{assignedUser.name}</span>
        </div>
      )}

      {shift.status === 'unavailable' && shift.unavailableReason && (
        <div className="flex items-center gap-2 text-sm text-gray-600 bg-white px-3 py-2 rounded-md">
          <AlertCircleIcon className="w-4 h-4" />
          <span>{shift.unavailableReason}</span>
        </div>
      )}
    </motion.button>
  )
}
