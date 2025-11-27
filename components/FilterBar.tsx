import React from 'react'
import { Timeslot, ShiftStatus } from '../types'
import { FilterIcon } from 'lucide-react'
interface FilterBarProps {
  selectedTimeslot: Timeslot | 'all'
  selectedStatus: ShiftStatus | 'all'
  onTimeslotChange: (timeslot: Timeslot | 'all') => void
  onStatusChange: (status: ShiftStatus | 'all') => void
}
export function FilterBar({
  selectedTimeslot,
  selectedStatus,
  onTimeslotChange,
  onStatusChange,
}: FilterBarProps) {
  const timeslots: Array<{
    value: Timeslot | 'all'
    label: string
  }> = [
    {
      value: 'all',
      label: 'All Times',
    },
    {
      value: 'morning',
      label: 'Morning',
    },
    {
      value: 'afternoon',
      label: 'Afternoon',
    },
    {
      value: 'evening',
      label: 'Evening',
    },
    {
      value: 'night',
      label: 'Night',
    },
  ]
  const statuses: Array<{
    value: ShiftStatus | 'all'
    label: string
  }> = [
    {
      value: 'all',
      label: 'All Status',
    },
    {
      value: 'open',
      label: 'Open',
    },
    {
      value: 'assigned',
      label: 'Assigned',
    },
    {
      value: 'unavailable',
      label: 'Unavailable',
    },
  ]
  return (
    <div className="flex items-center gap-4 flex-wrap">
      <div className="flex items-center gap-2 text-sm text-gray-600">
        <FilterIcon className="w-4 h-4" />
        <span className="font-medium">Filters:</span>
      </div>

      <div className="flex items-center gap-2">
        <label htmlFor="timeslot-filter" className="text-sm text-gray-600">
          Time:
        </label>
        <select
          id="timeslot-filter"
          value={selectedTimeslot}
          onChange={(e) => onTimeslotChange(e.target.value as Timeslot | 'all')}
          className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {timeslots.map((slot) => (
            <option key={slot.value} value={slot.value}>
              {slot.label}
            </option>
          ))}
        </select>
      </div>

      <div className="flex items-center gap-2">
        <label htmlFor="status-filter" className="text-sm text-gray-600">
          Status:
        </label>
        <select
          id="status-filter"
          value={selectedStatus}
          onChange={(e) =>
            onStatusChange(e.target.value as ShiftStatus | 'all')
          }
          className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {statuses.map((status) => (
            <option key={status.value} value={status.value}>
              {status.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  )
}
