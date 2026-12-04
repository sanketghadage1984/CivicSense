/**
 * Standardized API response helpers.
 * All responses follow the shape: { success, message, data?, pagination?, errors? }
 */

/**
 * Send a successful JSON response.
 *
 * @param {import('express').Response} res
 * @param {*} data - Payload to send
 * @param {string} message
 * @param {number} statusCode - HTTP status code (default 200)
 * @param {object|null} pagination - Pagination metadata (optional)
 */
export const successResponse = (
  res,
  data,
  message = 'Success',
  statusCode = 200,
  pagination = null
) => {
  const body = {
    success: true,
    message,
    data,
  };

  if (pagination) {
    body.pagination = pagination;
  }

  return res.status(statusCode).json(body);
};

/**
 * Send an error JSON response.
 *
 * @param {import('express').Response} res
 * @param {string} message
 * @param {number} statusCode - HTTP status code (default 500)
 * @param {Array|null} errors - Field-level validation errors (optional)
 */
export const errorResponse = (res, message = 'An error occurred', statusCode = 500, errors = null) => {
  const body = {
    success: false,
    message,
  };

  if (errors) {
    body.errors = errors;
  }

  return res.status(statusCode).json(body);
};

/**
 * Build a pagination metadata object.
 *
 * @param {number} page - Current page (1-indexed)
 * @param {number} limit - Items per page
 * @param {number} total - Total item count
 * @returns {{ page, limit, total, totalPages, hasNextPage, hasPrevPage }}
 */
export const buildPagination = (page, limit, total) => {
  const totalPages = Math.ceil(total / limit);
  return {
    page,
    limit,
    total,
    totalPages,
    hasNextPage: page < totalPages,
    hasPrevPage: page > 1,
  };
};
