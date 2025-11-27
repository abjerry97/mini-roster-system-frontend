import React, { useMemo, useState } from 'react'
import { Shift, User } from '../types'
import { XIcon, CalendarIcon, RepeatIcon } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { formatDateISO } from '../utils/mockData'
interface RepeatShiftModalProps {
  isOpen: boolean
  shift: Shift
  assignedUser: User
  availableShifts: Shift[]
  onClose: () => void
  onRepeat: (shiftIds: string[]) => void
}
export function RepeatShiftModal({
  isOpen,
  shift,
  assignedUser,
  availableShifts,
  onClose,
  onRepeat,
}: RepeatShiftModalProps) {
  const [selectedDates, setSelectedDates] = useState<Set<string>>(new Set())
  // Find matching shifts (same timeslot, position, and open status)
  const matchingShifts = useMemo(() => {
    return availableShifts.filter(
      (s) =>
        s.id !== shift.id &&
        s.timeslot === shift.timeslot &&
        s.position === shift.position &&
        s.status === 'open' &&
        new Date(s.date) > new Date(shift.date),
    )
  }, [availableShifts, shift])
  // Group by week for better display
  const shiftsByWeek = useMemo(() => {
    const weeks: {
      weekStart: Date
      shifts: Shift[]
    }[] = []
    const shiftsByDate = new Map<string, Shift>()
    matchingShifts.forEach((s) => {
      shiftsByDate.set(s.date, s)
    })
    const sortedDates = Array.from(shiftsByDate.keys()).sort()
    sortedDates.forEach((dateStr) => {
      const date = new Date(dateStr)
      const weekStart = new Date(date)
      weekStart.setDate(date.getDate() - date.getDay())
      let week = weeks.find(
        (w) => formatDateISO(w.weekStart) === formatDateISO(weekStart),
      )
      if (!week) {
        week = {
          weekStart,
          shifts: [],
        }
        weeks.push(week)
      }
      week.shifts.push(shiftsByDate.get(dateStr)!)
    })
    return weeks
  }, [matchingShifts])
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
  const selectAll = () => {
    setSelectedDates(new Set(matchingShifts.map((s) => s.id)))
  }
  const clearAll = () => {
    setSelectedDates(new Set())
  }
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (selectedDates.size > 0) {
      onRepeat(Array.from(selectedDates))
      setSelectedDates(new Set())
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
              <div>
                <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                  <RepeatIcon className="w-5 h-5" />
                  Repeat Assignment
                </h2>
                <p className="text-sm text-gray-600 mt-1">
                  Assign {assignedUser.name} to matching {shift.timeslot} shifts
                </p>
              </div>
              <button
                onClick={onClose}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                aria-label="Close modal"
              >
                <XIcon className="w-5 h-5" />
              </button>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="flex-1 flex flex-col">
            <div className="flex-1 overflow-y-auto p-6">
              {matchingShifts.length === 0 ? (
                <div className="text-center py-8">
                  <CalendarIcon className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                  <p className="text-gray-600">
                    No matching open shifts found for future dates
                  </p>
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between mb-4">
                    <p className="text-sm text-gray-600">
                      Select dates to repeat this assignment (
                      {selectedDates.size} selected)
                    </p>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={selectAll}
                        className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                      >
                        Select All
                      </button>
                      <span className="text-gray-300">|</span>
                      <button
                        type="button"
                        onClick={clearAll}
                        className="text-sm text-gray-600 hover:text-gray-700 font-medium"
                      >
                        Clear
                      </button>
                    </div>
                  </div>

                  <div className="space-y-6">
                    {shiftsByWeek.map((week, weekIndex) => (
                      <div key={weekIndex}>
                        <h3 className="text-sm font-medium text-gray-700 mb-3">
                          Week of{' '}
                          {week.weekStart.toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                          })}
                        </h3>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                          {week.shifts.map((s) => {
                            const date = new Date(s.date)
                            const isSelected = selectedDates.has(s.id)
                            return (
                              <motion.label
                                key={s.id}
                                className={`relative flex flex-col p-3 rounded-lg border-2 cursor-pointer transition-all ${isSelected ? 'border-blue-600 bg-blue-50' : 'border-gray-200 hover:border-gray-300 bg-white'}`}
                                whileHover={{
                                  scale: 1.02,
                                }}
                                whileTap={{
                                  scale: 0.98,
                                }}
                              >
                                <input
                                  type="checkbox"
                                  checked={isSelected}
                                  onChange={() => toggleDate(s.id)}
                                  className="absolute top-3 right-3 w-4 h-4 text-blue-600 rounded"
                                />
                                <div className="pr-6">
                                  <p className="font-medium text-gray-900">
                                    {date.toLocaleDateString('en-US', {
                                      weekday: 'short',
                                    })}
                                  </p>
                                  <p className="text-sm text-gray-600">
                                    {date.toLocaleDateString('en-US', {
                                      month: 'short',
                                      day: 'numeric',
                                    })}
                                  </p>
                                </div>
                              </motion.label>
                            )
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                </>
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
                  disabled={selectedDates.size === 0}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Repeat to {selectedDates.size}{' '}
                  {selectedDates.size === 1 ? 'Date' : 'Dates'}
                </button>
              </div>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
