/**
 * JSONPlaceholder's /users records don't have firstName/lastName/department
 * fields — they have a single "name" and a nested "company.name".
 * We map onto those fields so the UI can work with the flat shape the
 * assignment describes, while still round-tripping through the real API shape.
 */

export function toFormUser(apiUser) {
  const [firstName = '', ...rest] = (apiUser.name || '').split(' ');
  return {
    id: apiUser.id,
    firstName,
    lastName: rest.join(' '),
    email: apiUser.email || '',
    department: apiUser.company?.name || '',
    // kept so we don't lose data JSONPlaceholder generated, in case
    // it's ever needed (phone, website, address, etc.)
    _raw: apiUser,
  };
}

export function toApiPayload(formUser) {
  return {
    ...(formUser._raw || {}),
    id: formUser.id,
    name: `${formUser.firstName} ${formUser.lastName}`.trim(),
    email: formUser.email,
    company: {
      ...(formUser._raw?.company || {}),
      name: formUser.department,
    },
  };
}

export function emptyFormUser() {
  return {
    id: null,
    firstName: '',
    lastName: '',
    email: '',
    department: '',
    _raw: {},
  };
}
