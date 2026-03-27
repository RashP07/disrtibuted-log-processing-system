const success = (res, statusCode, data, message) => {
  const response = { success: true };
  if (message) response.message = message;
  if (data !== undefined) response.data = data;
  return res.status(statusCode).json(response);
};

const error = (res, statusCode, errorMessage, details) => {
  const response = {
    success: false,
    error: errorMessage,
  };
  if (details) response.details = details;
  return res.status(statusCode).json(response);
};

module.exports = { success, error };
