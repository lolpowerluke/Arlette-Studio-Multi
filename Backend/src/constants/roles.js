export const ROLES = ['admin', 'technieker', 'vrijwilliger'];

// Log in with email + password and use the /admin pages. A technieker gets a
// subset: the werkplaats (rentals, inspection, repair), buggy edits without prices,
// and read-only catalogue data. No volunteers, settings or accounts.
export const STAFF_ROLES = ['admin', 'technieker'];

export const isStaff = (user) => STAFF_ROLES.includes(user?.role);
