const apiResponse = (req, res, next) => {
  const originalJson = res.json.bind(res);

  res.success = (data = null, message = "Success", statusCode = 200) => {
    return res.status(statusCode).json({
      success: true,
      message,
      data,
    });
  };

  res.fail = (message = "Request failed", statusCode = 400, errors = null) => {
    return res.status(statusCode).json({
      success: false,
      message,
      errors,
    });
  };

  res.json = (body) => {
    if (body && typeof body === "object" && Object.prototype.hasOwnProperty.call(body, "success")) {
      return originalJson(body);
    }

    if (res.statusCode >= 400) {
      return originalJson({
        success: false,
        message: body && body.message ? body.message : "Request failed",
        errors: body && body.errors ? body.errors : null,
      });
    }

    const response = {
      success: true,
      message: body && body.message ? body.message : "Success",
    };

    if (body && typeof body === "object") {
      const { message, ...data } = body;

      if (Object.keys(data).length > 0) {
        response.data = data;
      }
    } else if (body !== undefined) {
      response.data = body;
    }

    return originalJson(response);
  };

  next();
};

module.exports = apiResponse;
