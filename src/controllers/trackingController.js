const Tracking = require('../models/Tracking');
const { successResponse, errorResponse, ErrorCodes } = require('../utils/apiResponse');

const syncLogs = async (req, res) => {
  const { logs } = req.body;
  if (!logs || !Array.isArray(logs)) {
    return errorResponse(res, 'Logs payload must be an array', ErrorCodes.TRACKING_SYNC_FAILED, 400);
  }

  try {
    const userId = req.user.userId;
    // Map entries injecting authenticated userId
    const mapped = logs.map((log) => ({
      userId,
      logType: log.logType,
      valueDouble: log.valueDouble,
      valueString: log.valueString,
      timestamp: new Date(log.timestamp),
    }));

    // Perform batch insert
    const inserted = await Tracking.insertMany(mapped);
    return successResponse(res, { syncedCount: inserted.length }, 'Batch logs synced successfully');
  } catch (err) {
    return errorResponse(res, 'Logs sync failed', ErrorCodes.TRACKING_SYNC_FAILED, 500, err.message);
  }
};

const getLogs = async (req, res) => {
  try {
    const list = await Tracking.find({ userId: req.user.userId }).sort({ timestamp: -1 });
    return successResponse(res, list, 'Logs retrieved successfully');
  } catch (err) {
    return errorResponse(res, 'Failed to retrieve logs', ErrorCodes.INTERNAL_SERVER_ERROR, 500, err.message);
  }
};

module.exports = {
  syncLogs,
  getLogs,
};
