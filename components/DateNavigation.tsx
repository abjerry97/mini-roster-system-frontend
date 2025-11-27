import React from 'react'
import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-react'
import { formatDate } from '../utils/mockData'
interface DateNavigationProps {
  selectedDate: Date
  onDateChange: (date: Date) => void
}
export function DateNavigation({
  selectedDate,
  onDateChange,
}: DateNavigationProps) {
  const goToPreviousWeek = () => {
    const newDate = new Date(selectedDate)
    newDate.setDate(newDate.getDate() - 7)
    onDateChange(newDate)
  }
  const goToNextWeek = () => {
    const newDate = new Date(selectedDate)
    newDate.setDate(newDate.getDate() + 7)
    onDateChange(newDate)
  }
  const goToToday = () => {
    onDateChange(new Date())
  }
  const weekStart = new Date(selectedDate)
  weekStart.setDate(selectedDate.getDate() - selectedDate.getDay())
  const weekEnd = new Date(weekStart)
  weekEnd.setDate(weekStart.getDate() + 6)
  return (
    <div className="flex items-center gap-4">
      <button
        onClick={goToPreviousWeek}
        className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
        aria-label="Previous week"
      >
        <ChevronLeftIcon className="w-5 h-5" />
      </button>

      <div className="flex items-center gap-3">
        <h2 className="text-lg font-semibold text-gray-900">
          {formatDate(weekStart)} - {formatDate(weekEnd)}
        </h2>
        <button
          onClick={goToToday}
          className="px-3 py-1 text-sm font-medium text-blue-600 hover:bg-blue-50 rounded-md transition-colors"
        >
          Today
        </button>
      </div>

      <button
        onClick={goToNextWeek}
        className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
        aria-label="Next week"
      >
        <ChevronRightIcon className="w-5 h-5" />
      </button>
    </div>
  )
}
