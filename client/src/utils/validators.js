export function validateRequired(value, fieldName = 'This field') {
  if (!value || (typeof value === 'string' && !value.trim())) {
    return `${fieldName} is required`
  }
  return null
}

export function validateEmail(email) {
  if (!email) return 'Email is required'
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!re.test(email)) return 'Please enter a valid email address'
  return null
}

export function validatePassword(password) {
  if (!password) return 'Password is required'
  if (password.length < 8) return 'Password must be at least 8 characters'
  if (!/[A-Z]/.test(password)) return 'Password must contain at least one uppercase letter'
  if (!/[0-9]/.test(password)) return 'Password must contain at least one number'
  return null
}

export function validatePasswordMatch(password, confirmPassword) {
  if (!confirmPassword) return 'Please confirm your password'
  if (password !== confirmPassword) return 'Passwords do not match'
  return null
}

export function validatePhone(phone) {
  if (!phone) return null // Optional
  const re = /^[6-9]\d{9}$/
  if (!re.test(phone.replace(/\s/g, ''))) {
    return 'Please enter a valid 10-digit Indian phone number'
  }
  return null
}

export function validateMinLength(value, min, fieldName = 'This field') {
  if (!value) return `${fieldName} is required`
  if (value.trim().length < min) return `${fieldName} must be at least ${min} characters`
  return null
}

export function validateMaxLength(value, max, fieldName = 'This field') {
  if (value && value.length > max) return `${fieldName} must be at most ${max} characters`
  return null
}

export function validateLatLng(lat, lng) {
  if (lat === null || lat === undefined || lng === null || lng === undefined) {
    return 'Please select a location on the map'
  }
  if (lat < -90 || lat > 90) return 'Invalid latitude'
  if (lng < -180 || lng > 180) return 'Invalid longitude'
  return null
}

export function validateImageFile(file) {
  const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']
  if (!allowed.includes(file.type)) {
    return `${file.name}: Only JPEG, PNG, WebP, or GIF images are allowed`
  }
  const maxSize = 5 * 1024 * 1024 // 5MB
  if (file.size > maxSize) {
    return `${file.name}: File size must be less than 5MB`
  }
  return null
}

export function validateForm(fields) {
  const errors = {}
  let hasErrors = false
  Object.entries(fields).forEach(([key, { value, validators }]) => {
    for (const validator of validators) {
      const error = validator(value)
      if (error) {
        errors[key] = error
        hasErrors = true
        break
      }
    }
  })
  return { errors, hasErrors }
}
