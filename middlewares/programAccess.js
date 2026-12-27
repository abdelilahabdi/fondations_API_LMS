const Course = require("../models/Course");
const Module = require("../models/Module");
const { checkModuleAccess } = require("../services/programService");

async function ownCourse(req, res, next) {
  try {
    const course = await Course.findOne({ _id: req.params.courseId, trainer: req.user.id });
    if (!course) return res.status(404).json({ message: "Cours introuvable ou non autorisé." });
    req.course = course;
    next();
  } catch (error) {
    next(error);
  }
}

async function accessModule(req, res, next) {
  try {
    const item = await Module.findById(req.params.moduleId || req.params.id);
    await checkModuleAccess(req.user, item, req.method !== "GET" && req.method !== "HEAD");
    next();
  } catch (error) {
    next(error);
  }
}

module.exports = { ownCourse, accessModule };
