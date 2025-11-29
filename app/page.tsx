"use client"
import { useEffect, useMemo, useState } from 'react'
import {
  UserRole,
  Shift,
  Timeslot,
  ShiftStatus,
  User,
} from '../types'

import { RoleToggle } from '../components/RoleToggle'
import { DateNavigation } from '../components/DateNavigation'
import { FilterBar } from '../components/FilterBar'
import { ShiftCard } from '../components/ShiftCard'
import { ShiftDetailPanel } from '../components/ShiftDetailPanel'
import { AssignUserModal } from '../components/AssignUserModal'
import { UnavailableModal } from '../components/UnavailableModal'
import { CalendarIcon } from 'lucide-react'
import { motion } from 'framer-motion'

import {
  fetchShifts,
  fetchUsers,
  assignUserToShift,
  removeAssignmentFromShift,
  markShiftUnavailable,
} from '@/lib/api'

import { formatDateISO, getWeekDates } from '../utils/mockData'
import { RepeatShiftModal } from '@/components/RepeatShiftModal'

export default function ShiftSchedule() {
  const [currentRole, setCurrentRole] = useState<UserRole>('ADMIN')
  const [currentUserId, setCurrentUserId] = useState('1')

  const [selectedDate, setSelectedDate] = useState(new Date())
  const [selectedShift, setSelectedShift] = useState<Shift | null>(null)

  const [shifts, setShifts] = useState<Shift[]>([])
  const [users, setUsers] = useState<User[]>([])

  const [selectedTimeslot, setSelectedTimeslot] = useState<Timeslot | 'all'>('all')
  const [selectedStatus, setSelectedStatus] = useState<ShiftStatus | 'all'>('all')

  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false)
  const [isUnavailableModalOpen, setIsUnavailableModalOpen] = useState(false)
  const [isRepeatModalOpen, setIsRepeatModalOpen] = useState(false)

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const weekDates = useMemo(() => getWeekDates(selectedDate), [selectedDate])

  useEffect(() => {
    const fetchData = async () => {
      const start = formatDateISO(weekDates[0])
      const end = formatDateISO(weekDates[6])

      setLoading(true)
      try {
        const [shiftData, userData] = await Promise.all([
          fetchShifts(start, end),
          fetchUsers(),
        ])

        if (Array.isArray(shiftData)) setShifts(shiftData as Shift[])
        if (Array.isArray(userData)) {
          setUsers(userData)
          setCurrentUserId(userData[1]?.id)
        }
      } catch (err) {
        console.error(err)
        setError('Failed to load data')
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [weekDates])

  const filteredShifts = useMemo(() => {
    return shifts.filter((shift) => {
      const isInWeek = weekDates.some(
        (date) => formatDateISO(date) === shift.date,
      )

      const matchesTimeslot =
        selectedTimeslot === 'all' || shift.timeslot === selectedTimeslot

      const matchesStatus =
        selectedStatus === 'all' || shift.status === selectedStatus

      if (currentRole === 'USER') {
        const isUserShift = shift.assignedUserId === currentUserId
        const isOpenShift = shift.status === 'open'
        return isInWeek && matchesTimeslot && matchesStatus && (isUserShift || isOpenShift)
      }

      return isInWeek && matchesTimeslot && matchesStatus
    })
  }, [shifts, weekDates, selectedTimeslot, selectedStatus, currentRole, currentUserId])

  const groupedShifts = useMemo(() => {
    const grouped: Record<string, Shift[]> = {}
    filteredShifts.forEach((shift) => {
      if (!grouped[shift.date]) grouped[shift.date] = []
      grouped[shift.date].push(shift)
    })
    return grouped
  }, [filteredShifts])

  const refreshShifts = async () => {
    const start = formatDateISO(weekDates[0])
    const end = formatDateISO(weekDates[6])
    const data = await fetchShifts(start, end)
    setShifts(data as Shift[])
  }

  const handleAssignUser = async (userId: string, shiftIds: string[]) => {
    if (!selectedShift) return

    await Promise.all(
      shiftIds.map((id) => assignUserToShift(id, userId, selectedShift.date)),
    )

    setIsAssignModalOpen(false)
    setSelectedShift(null)
    refreshShifts()
  }

  const handleRepeatAssignment = async (shiftIds: string[]) => {
    if (!selectedShift?.assignedUserId) return

    await Promise.all(
      shiftIds.map((id) =>
        assignUserToShift(id, selectedShift.assignedUserId!, selectedShift.date),
      ),
    )

    setIsRepeatModalOpen(false)
    setSelectedShift(null)
    refreshShifts()
  }

  const handleRemoveAssignment = async () => {
    if (!selectedShift) return
    await removeAssignmentFromShift(selectedShift.assignmentId)
    setSelectedShift(null)
    refreshShifts()
  }

  const handleMarkUnavailable = async (reason: string) => {
    if (!selectedShift) return
    await markShiftUnavailable(currentUserId, selectedShift.assignmentId, reason)
    setIsUnavailableModalOpen(false)
    setSelectedShift(null)
    refreshShifts()
  }

  const availableUsers = users.filter((u) => u.role === 'USER')

  return (
    <div className="min-h-screen bg-gray-50 text-black">
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center gap-3">
              <CalendarIcon className="w-8 h-8 text-blue-600" />
              <h1 className="text-3xl font-bold">Shift Scheduler</h1>
            </div>
            <RoleToggle currentRole={currentRole} onRoleChange={setCurrentRole} />
          </div>

          <div className="flex flex-col lg:flex-row justify-between gap-4">
            <DateNavigation selectedDate={selectedDate} onDateChange={setSelectedDate} />
            <FilterBar
              selectedTimeslot={selectedTimeslot}
              selectedStatus={selectedStatus}
              onTimeslotChange={setSelectedTimeslot}
              onStatusChange={setSelectedStatus}
            />
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        {loading ? (
          <p className="text-center text-gray-500">Loading shifts...</p>
        ) : error ? (
          <p className="text-center text-red-500">{error}</p>
        ) : Object.keys(groupedShifts).length === 0 ? (
          <p className="text-center text-gray-500">No shifts available</p>
        ) : (
          weekDates.map((date) => {
            const dateStr = formatDateISO(date)
            const dayShifts = groupedShifts[dateStr] || []
            if (!dayShifts.length) return null

            return (
              <motion.div key={dateStr} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                <h2 className="text-lg font-semibold mb-4">
                  {date.toLocaleDateString('en-US', {
                    weekday: 'long',
                    month: 'long',
                    day: 'numeric',
                  })}
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {dayShifts.map((shift) => {
                    const assignedUser = shift.assignedUserId
                      ? users.find((u) => u.id === shift.assignedUserId)
                      : undefined

                    return (
                      <ShiftCard
                        key={shift.id}
                        shift={shift}
                        assignedUser={assignedUser}
                        isSelected={selectedShift?.id === shift.id}
                        onClick={() => setSelectedShift(shift)}
                      />
                    )
                  })}
                </div>
              </motion.div>
            )
          })
        )}
      </main>

      {selectedShift && (
        <ShiftDetailPanel
          shift={selectedShift}
          assignedUser={users.find((u) => u.id === selectedShift.assignedUserId)}
          currentRole={currentRole}
          currentUserId={currentUserId}
          onClose={() => setSelectedShift(null)}
          onAssignUser={() => setIsAssignModalOpen(true)}
          onRemoveAssignment={handleRemoveAssignment}
          onMarkUnavailable={() => setIsUnavailableModalOpen(true)}
          onRepeatAssignment={
            currentRole === 'ADMIN' && selectedShift.status === 'assigned'
              ? () => setIsRepeatModalOpen(true)
              : undefined
          }
        />
      )}

      {selectedShift && (
        <>
          <AssignUserModal
            isOpen={isAssignModalOpen}
            users={availableUsers}
            currentShift={selectedShift}
            availableShifts={shifts}
            onClose={() => setIsAssignModalOpen(false)}
            onAssign={handleAssignUser}
          />

          {selectedShift.assignedUserId && (
            <RepeatShiftModal
              isOpen={isRepeatModalOpen}
              shift={selectedShift}
              assignedUser={users.find((u) => u.id === selectedShift.assignedUserId)!}
              availableShifts={shifts}
              onClose={() => setIsRepeatModalOpen(false)}
              onRepeat={handleRepeatAssignment}
            />
          )}
        </>
      )}

      <UnavailableModal
        isOpen={isUnavailableModalOpen}
        onClose={() => setIsUnavailableModalOpen(false)}
        onSubmit={handleMarkUnavailable}
      />
    </div>
  )
}