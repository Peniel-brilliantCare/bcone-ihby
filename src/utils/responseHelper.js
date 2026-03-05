/**
 * Send a standardized success response
 * @param {Object} res - Express response object
 * @param {*} data - Response data payload
 * @param {string} [message] - Optional success message
 * @param {number} [statusCode=200] - HTTP status code
 */
export function sendSuccess(res, data, message = "Success", statusCode = 200) {
  return res.status(statusCode).json({
    status: "success",
    data,
    message,
  });
}

/**
 * Send a standardized error response
 * @param {Object} res - Express response object
 * @param {string} code - Error code
 * @param {string} message - Human-readable error message
 * @param {number} [statusCode=500] - HTTP status code
 */
export function sendError(res, code, message, statusCode = 500) {
  return res.status(statusCode).json({
    status: "error",
    error: { code, message },
  });
}
