import { ASSIGN_USER_MUTATION, MARK_UNAVAILABLE_MUTATION, REMOVE_ASSIGNMENT_MUTATION, SHIFTS_QUERY, USERS_QUERY } from '@/queries/mutations';
import { User } from '@/types';
import axios from 'axios';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:3000';

type ShiftFromApi = {
  id: string;
  date: string;
  timeslot: 'morning' | 'afternoon' | 'evening' | string;
  startTime?: string;
  endTime?: string;
  name?: string;
  status: 'open' | 'assigned' | 'unavailable';
  assignedUserId?: string | null;
  unavailableReason?: string | null;
};
 

async function graphqlRequest<T>(query: string, variables?: Record<string, unknown>): Promise<T> {
  const response = await axios.post(
    `${API_BASE}/graphql`,
    { query, variables },  
    { headers: { 'Content-Type': 'application/json' } }
  );

  if (response.data.errors) {
    throw new Error(response.data.errors.map((e: { message: string; }) => e.message).join(', '));
  }

  return response.data.data;
}



export async function fetchShifts(start: string, end: string): Promise<ShiftFromApi[]> {

  console.log(start,end)
  const data = await graphqlRequest<{ calendarShifts: ShiftFromApi[] }>(SHIFTS_QUERY, { start, end });
  console.log(data)
  return data.calendarShifts;
}

export async function fetchUsers(): Promise<User[]> {
  const data = await graphqlRequest<{ users: User[] }>(USERS_QUERY);
  return data.users;
}

export async function assignUserToShift(scheduleId: string, userId: string,date:string) {
  console.log(scheduleId,userId,date)
  const data = await graphqlRequest<{ assignUserToShift: ShiftFromApi }>(ASSIGN_USER_MUTATION, { scheduleId, userId ,date});
  return data.assignUserToShift;
}

export async function removeAssignmentFromShift(assignmentId: string) {
  const data = await graphqlRequest<{ removeAssignmentFromShift:boolean }>(REMOVE_ASSIGNMENT_MUTATION, { assignmentId });
  return data.removeAssignmentFromShift;
}

export async function markShiftUnavailable(shiftId: string, reason: string) {
  const data = await graphqlRequest<{ markShiftUnavailable: ShiftFromApi }>(MARK_UNAVAILABLE_MUTATION, { shiftId, reason });
  return data.markShiftUnavailable;
}
