export const SHIFTS_QUERY = `
  query ($start: String!, $end: String!) {
    calendarShifts(startDate: $start, endDate: $end) {
      id
      date
      timeslot
      startTime
      endTime
      status
      position
      assignedUserId
      assignedUserName
      unavailableReason
      assignmentId
      scheduleId
      shiftId
    }
  }
`;

export const USERS_QUERY = `
  query Users {
    users {
      id
      name
      role
      email
    }
  }
`;
export const ASSIGN_USER_MUTATION = `
mutation AssignUserToShift($scheduleId: String!, $userId: String!, $date: String!) {
  assignUser(input: {
    userId: $userId,
    scheduleId: $scheduleId,
    date: $date
  }) {
    id
    date
    status
    user {
      name
      email
    }
  }
}`


export const REMOVE_ASSIGNMENT_MUTATION = `
    mutation removeAssignment ($assignmentId: String!) {
  removeAssignment(assignmentId: $assignmentId)
}
`;

export const MARK_UNAVAILABLE_MUTATION = `
  mutation MarkShiftUnavailable($shiftId: ID!, $reason: String!) {
    markShiftUnavailable(shiftId: $shiftId, reason: $reason) {
      id
      status
      unavailableReason
    }
  }
`;
