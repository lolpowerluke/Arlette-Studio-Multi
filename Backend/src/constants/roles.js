export const ROLES = ['admin', 'technieker', 'vrijwilliger'];

// Log in with email + password and use the /admin pages. A technieker gets a
// subset: buggy maintenance, and read-only volunteers and catalogue data.
export const STAFF_ROLES = ['admin', 'technieker'];

export const isStaff = (user) => STAFF_ROLES.includes(user?.role);
