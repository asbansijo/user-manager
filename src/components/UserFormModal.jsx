import React, { useEffect, useState } from 'react';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate(values) {
  const errors = {};
  if (!values.firstName.trim()) errors.firstName = 'First name is required.';
  else if (values.firstName.trim().length < 2) errors.firstName = 'Must be at least 2 characters.';

  if (!values.lastName.trim()) errors.lastName = 'Last name is required.';

  if (!values.email.trim()) errors.email = 'Email is required.';
  else if (!EMAIL_RE.test(values.email.trim())) errors.email = 'Enter a valid email address.';

  if (!values.department.trim()) errors.department = 'Department is required.';

  return errors;
}

export default function UserFormModal({ open, mode, initialValues, onSubmit, onClose, submitting, serverError }) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  useEffect(() => {
    if (open) {
      setValues(initialValues);
      setErrors({});
      setTouched({});
    }
  }, [open, initialValues]);

  useEffect(() => {
    if (!open) return;
    function handleKey(e) {
      if (e.key === 'Escape') onClose();
    }
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const update = (field) => (e) => setValues((v) => ({ ...v, [field]: e.target.value }));
  const blur = (field) => () => setTouched((t) => ({ ...t, [field]: true }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = validate(values);
    setErrors(nextErrors);
    setTouched({ firstName: true, lastName: true, email: true, department: true });
    if (Object.keys(nextErrors).length > 0) return;
    await onSubmit(values);
  };

  const fieldError = (field) => (touched[field] && errors[field] ? errors[field] : null);

  return (
    <div className="modal-overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={mode === 'add' ? 'Add user' : 'Edit user'}>
        <div className="modal__header">
          <h2>{mode === 'add' ? 'Add new entry' : `Edit entry #${String(values.id).padStart(3, '0')}`}</h2>
          <button className="icon-btn" onClick={onClose} aria-label="Close form">×</button>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-grid">
            <div className="form-field">
              <label htmlFor="firstName">First name</label>
              <input
                id="firstName"
                value={values.firstName}
                onChange={update('firstName')}
                onBlur={blur('firstName')}
                aria-invalid={!!fieldError('firstName')}
                autoFocus
              />
              {fieldError('firstName') && <p className="field-error">{fieldError('firstName')}</p>}
            </div>

            <div className="form-field">
              <label htmlFor="lastName">Last name</label>
              <input
                id="lastName"
                value={values.lastName}
                onChange={update('lastName')}
                onBlur={blur('lastName')}
                aria-invalid={!!fieldError('lastName')}
              />
              {fieldError('lastName') && <p className="field-error">{fieldError('lastName')}</p>}
            </div>

            <div className="form-field form-field--full">
              <label htmlFor="email">Email</label>
              <input
                id="email"
                type="email"
                value={values.email}
                onChange={update('email')}
                onBlur={blur('email')}
                aria-invalid={!!fieldError('email')}
              />
              {fieldError('email') && <p className="field-error">{fieldError('email')}</p>}
            </div>

            <div className="form-field form-field--full">
              <label htmlFor="department">Department</label>
              <input
                id="department"
                value={values.department}
                onChange={update('department')}
                onBlur={blur('department')}
                aria-invalid={!!fieldError('department')}
              />
              {fieldError('department') && <p className="field-error">{fieldError('department')}</p>}
            </div>
          </div>

          {serverError && <p className="form-error">{serverError}</p>}

          <div className="modal__actions">
            <button type="button" className="btn btn--ghost" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn--primary" disabled={submitting}>
              {submitting ? 'Saving…' : mode === 'add' ? 'Add entry' : 'Save changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
