import React from 'react'
import { Shift, User, UserRole } from '../types'
import {
  XIcon,
  UserPlusIcon,
  UserMinusIcon,
  AlertCircleIcon,
  RepeatIcon,
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
interface ShiftDetailPanelProps {
  shift: Shift | null
  assignedUser?: User
  currentRole: UserRole
  currentUserId: string
  onClose: () => void
  onAssignUser: () => void
  onRemoveAssignment: () => void
  onMarkUnavailable: () => void
  onRepeatAssignment?: () => void
}
export function ShiftDetailPanel({
  shift,
  assignedUser,
  currentRole,
  currentUserId,
  onClose,
  onAssignUser,
  onRemoveAssignment,
  onMarkUnavailable,
  onRepeatAssignment,
}: ShiftDetailPanelProps) {
  if (!shift) return null
  const isUserAssignedToShift = shift.assignedUserId === currentUserId
  return (
    <AnimatePresence>
      <motion.div
        initial={{
          x: '100%',
        }}
        animate={{
          x: 0,
        }}
        exit={{
          x: '100%',
        }}
        transition={{
          type: 'spring',
          damping: 25,
          stiffness: 200,
        }}
        className="fixed right-0 top-0 h-full w-full md:w-96 bg-white shadow-2xl z-50 overflow-y-auto"
      >
        <div className="p-6">
          <div className="flex items-start justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 capitalize">
                {shift.timeslot} Shift
              </h2>
              <p className="text-sm text-gray-600 mt-1">
                {new Date(shift.date).toLocaleDateString('en-US', {
                  weekday: 'long',
                  month: 'long',
                  day: 'numeric',
                })}
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              aria-label="Close panel"
            >
              <XIcon className="w-5 h-5" />
            </button>
          </div>

          <div className="space-y-6">
            <div>
              <h3 className="text-sm font-medium text-gray-500 mb-2">
                Position
              </h3>
              <p className="text-lg text-gray-900">{shift.position}</p>
            </div>

            <div>
              <h3 className="text-sm font-medium text-gray-500 mb-2">Time</h3>
              <p className="text-lg text-gray-900">
                {shift.startTime} - {shift.endTime}
              </p>
            </div>

            <div>
              <h3 className="text-sm font-medium text-gray-500 mb-2">Status</h3>
              <span
                className={`inline-block px-3 py-1 rounded-full text-sm font-medium capitalize ${shift.status === 'open' ? 'bg-blue-100 text-blue-700' : shift.status === 'assigned' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}
              >
                {shift.status}
              </span>
            </div>

            {shift.status === 'assigned' && assignedUser && (
              <div>
                <h3 className="text-sm font-medium text-gray-500 mb-2">
                  Assigned To
                </h3>
                <div className="bg-gray-50 rounded-lg p-4">
                  <p className="font-medium text-gray-900">
                    {assignedUser.name}
                  </p>
                  <p className="text-sm text-gray-600 mt-1">
                    {assignedUser.email}
                  </p>
                </div>
              </div>
            )}

            {shift.status === 'unavailable' && shift.unavailableReason && (
              <div>
                <h3 className="text-sm font-medium text-gray-500 mb-2">
                  Unavailable Reason
                </h3>
                <div className="bg-gray-50 rounded-lg p-4 flex items-start gap-3">
                  <AlertCircleIcon className="w-5 h-5 text-gray-600 flex-shrink-0 mt-0.5" />
                  <p className="text-gray-900">{shift.unavailableReason}</p>
                </div>
              </div>
            )}

            <div className="pt-4 border-t space-y-3">
              {currentRole === 'ADMIN' && (
                <>
                  {shift.status === 'open' && (
                    <button
                      onClick={onAssignUser}
                      className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
                    >
                      <UserPlusIcon className="w-5 h-5" />
                      Assign User
                    </button>
                  )}

                  {shift.status === 'assigned' && (
                    <>
                      {onRepeatAssignment && (
                        <button
                          onClick={onRepeatAssignment}
                          className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-medium"
                        >
                          <RepeatIcon className="w-5 h-5" />
                          Repeat Assignment
                        </button>
                      )}
                      <button
                        onClick={onRemoveAssignment}
                        className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium"
                      >
                        <UserMinusIcon className="w-5 h-5" />
                        Remove Assignment
                      </button>
                    </>
                  )}
                </>
              )}

              {currentRole === 'USER' && (
                <>
                  {shift.status === 'open' && (
                    <button
                      onClick={onAssignUser}
                      className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium"
                    >
                      <UserPlusIcon className="w-5 h-5" />
                      Pick Up Shift
                    </button>
                  )}

                  {isUserAssignedToShift && (
                    <button
                      onClick={onMarkUnavailable}
                      className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors font-medium"
                    >
                      <AlertCircleIcon className="w-5 h-5" />
                      Mark Unavailable
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  )
}
