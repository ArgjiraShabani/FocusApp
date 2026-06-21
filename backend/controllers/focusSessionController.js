const FocusSession = require("../models/FocusSession");

const createSession = async (req, res) => {
  try {
    const { durationMinutes, completed, startedAt, endedAt } = req.body;

    const session = await FocusSession.create({
      user: req.user._id,
      durationMinutes,
      completed,
      startedAt,
      endedAt,
    });

    res.status(201).json(session);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

const getTodayFocus = async (req, res) => {
  try {
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);

    const sessions = await FocusSession.find({
      user: req.user._id,
      completed: true,
      endedAt: {
        $gte: startOfDay,
        $lte: endOfDay,
      },
    });

    const totalMinutes = sessions.reduce(
      (sum, session) => sum + session.durationMinutes,
      0
    );

    res.json({
      totalMinutes,
      sessionsCount: sessions.length,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

module.exports = {
  createSession,
  getTodayFocus,
};