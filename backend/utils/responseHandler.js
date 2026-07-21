export const sendResponse = (res, statusCode, success, data = [], errors = []) => {
    return res.status(statusCode).json({
        success,
        data,
        errors: Array.isArray(errors) ? errors : (errors ? [errors] : [])
    });
};