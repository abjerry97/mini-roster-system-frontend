import React, { useMemo, useState } from 'react'
import { User, Shift } from '../types'
import {
  XIcon,
  UserIcon,
  CalendarIcon,
  ChevronDownIcon,
  ChevronUpIcon,
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion' 
interface AssignUserModalProps {
  isOpen: boolean
  users: User[]
  currentShift: Shift
  availableShifts: Shift[]
  onClose: () => void
  onAssign: (userId: string, shiftIds: string[]) => void
}
export function AssignUserModal({
  isOpen,
  users,
  currentShift,
  availableShifts,
  onClose,
  onAssign,
}: AssignUserModalProps) {
  const [selectedUserId, setSelectedUserId] = useState<string>('')
  const [showRepeatSection, setShowRepeatSection] = useState(false)
  const [selectedDates, setSelectedDates] = useState<Set<string>>(new Set())
  // Find matching shifts for repetition
  const matchingShifts = useMemo(() => {
    return availableShifts.filter(
      (s) =>
        s.id !== currentShift.id &&
        s.timeslot === currentShift.timeslot &&
        s.position === currentShift.position &&
        s.status === 'open' &&
        new Date(s.date) > new Date(currentShift.date),
    )
  }, [availableShifts, currentShift])
  const toggleDate = (shiftId: string) => {
    setSelectedDates((prev) => {
      const next = new Set(prev)
      if (next.has(shiftId)) {
        next.delete(shiftId)
      } else {
        next.add(shiftId)
      }
      return next
    })
  }
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (selectedUserId) {
      const shiftIds = [currentShift.id, ...Array.from(selectedDates)]
      onAssign(selectedUserId, shiftIds)
      setSelectedUserId('')
      setSelectedDates(new Set())
      setShowRepeatSection(false)
    }
  }
  if (!isOpen) return null
  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <motion.div
          initial={{
            opacity: 0,
          }}
          animate={{
            opacity: 1,
          }}
          exit={{
            opacity: 0,
          }}
          className="absolute inset-0 bg-black bg-opacity-50"
          onClick={onClose}
        />

        <motion.div
          initial={{
            scale: 0.95,
            opacity: 0,
          }}
          animate={{
            scale: 1,
            opacity: 1,
          }}
          exit={{
            scale: 0.95,
            opacity: 0,
          }}
          className="relative bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col"
        >
          <div className="p-6 border-b">
            <div className="flex items-start justify-between">
              <h2 className="text-xl font-bold text-gray-900">
                Assign User to Shift
              </h2>
              <button
                onClick={onClose}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                aria-label="Close modal"
              >
                <XIcon className="w-5 h-5" />
              </button>
            </div>
            <p className="text-sm text-gray-600 mt-1">
              {currentShift.timeslot} shift on{' '}
              {new Date(currentShift.date).toLocaleDateString('en-US', {
                weekday: 'short',
                month: 'short',
                day: 'numeric',
              })}
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="flex-1 flex flex-col overflow-hidden"
          >
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Select User
                </label>
                <div className="space-y-2">
                  {users.map((user) => (
                    <label
                      key={user.id}
                      className={`flex items-center gap-3 p-3 rounded-lg border-2 cursor-pointer transition-colors ${selectedUserId === user.id ? 'border-blue-600 bg-blue-50' : 'border-gray-200 hover:border-gray-300'}`}
                    >
                      <input
                        type="radio"
                        name="user"
                        value={user.id}
                        checked={selectedUserId === user.id}
                        onChange={(e) => setSelectedUserId(e.target.value)}
                        className="w-4 h-4 text-blue-600"
                      />
                      <UserIcon className="w-5 h-5 text-gray-600" />
                      <div className="flex-1">
                        <p className="font-medium text-gray-900">{user.name}</p>
                        <p className="text-sm text-gray-600">{user.email}</p>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              {matchingShifts.length > 0 && (
                <div className="border-t pt-6">
                  <button
                    type="button"
                    onClick={() => setShowRepeatSection(!showRepeatSection)}
                    className="w-full flex items-center justify-between p-3 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    <div className="flex items-center gap-2">
                      <CalendarIcon className="w-5 h-5 text-gray-600" />
                      <span className="font-medium text-gray-900">
                        Repeat on multiple days
                      </span>
                      {selectedDates.size > 0 && (
                        <span className="px-2 py-0.5 bg-blue-100 text-blue-700 text-xs font-medium rounded-full">
                          +{selectedDates.size}
                        </span>
                      )}
                    </div>
                    {showRepeatSection ? (
                      <ChevronUpIcon className="w-5 h-5 text-gray-600" />
                    ) : (
                      <ChevronDownIcon className="w-5 h-5 text-gray-600" />
                    )}
                  </button>

                  <AnimatePresence>
                    {showRepeatSection && (
                      <motion.div
                        initial={{
                          height: 0,
                          opacity: 0,
                        }}
                        animate={{
                          height: 'auto',
                          opacity: 1,
                        }}
                        exit={{
                          height: 0,
                          opacity: 0,
                        }}
                        transition={{
                          duration: 0.2,
                        }}
                        className="overflow-hidden"
                      >
                        <div className="pt-4 space-y-3">
                          <p className="text-sm text-gray-600">
                            Select additional dates with matching{' '}
                            {currentShift.timeslot} shifts
                          </p>
                          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-64 overflow-y-auto">
                            {matchingShifts.slice(0, 12).map((s) => {
                              const date = new Date(s.date)
                              const isSelected = selectedDates.has(s.id)
                              return (
                                <label
                                  key={s.id}
                                  className={`flex flex-col p-2 rounded-lg border-2 cursor-pointer transition-all ${isSelected ? 'border-blue-600 bg-blue-50' : 'border-gray-200 hover:border-gray-300'}`}
                                >
                                  <input
                                    type="checkbox"
                                    checked={isSelected}
                                    onChange={() => toggleDate(s.id)}
                                    className="sr-only"
                                  />
                                  <p className="text-xs font-medium text-gray-900">
                                    {date.toLocaleDateString('en-US', {
                                      weekday: 'short',
                                    })}
                                  </p>
                                  <p className="text-xs text-gray-600">
                                    {date.toLocaleDateString('en-US', {
                                      month: 'short',
                                      day: 'numeric',
                                    })}
                                  </p>
                                </label>
                              )
                            })}
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )}
            </div>

            <div className="p-6 border-t bg-gray-50">
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-white transition-colors font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!selectedUserId}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Assign
                  {selectedDates.size > 0
                    ? ` to ${selectedDates.size + 1} Shifts`
                    : ''}
                </button>
              </div>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
