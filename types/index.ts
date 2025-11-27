export type UserRole = 'ADMIN' | 'USER'

export type ShiftStatus = 'open' | 'assigned' | 'unavailable'

export type Timeslot = 'morning' | 'afternoon' | 'evening' | 'night'

export interface User {
  id: string
  name: string
  email: string
  role: UserRole
}

export interface Shift {
  id: string
  date: string 
  timeslot: Timeslot
  startTime: string
  endTime: string
  status: ShiftStatus
  assignmentId:string
  assignedUserId?: string
  scheduleId:string
  unavailableReason?: string
  position: string
}

export interface Assignment {
  id: string
  shiftId: string
  userId: string
  assignedAt: string
}
