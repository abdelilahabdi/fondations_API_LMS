const mongoose = require("mongoose");
const Course = require("../models/Course");
const User = require("../models/User");

const trainerFields = "name email";

function isValidId(id) {
  return mongoose.isObjectIdOrHexString(id);
}

async function isActiveTrainer(id) {
  const trainer = await User.findOne({
    _id: id,
    role: "trainer",
    status: "active",
  });

  return Boolean(trainer);
}

const getAdminCourses = async (req, res, next) => {
  try {
    const courses = await Course.find()
      .populate("trainer", trainerFields)
      .sort({ createdAt: -1 });

    return res.status(200).json({
      count: courses.length,
      data: courses,
    });
  } catch (error) {
    next(error);
  }
};

const createAdminCourse = async (req, res, next) => {
  try {
    const {
      title,
      description,
      objectives,
      level,
      category,
      estimatedDuration,
      trainer,
    } = req.body;

    if (!(await isActiveTrainer(trainer))) {
      return res.status(400).json({
        message: "Choisissez un formateur actif.",
      });
    }

    const course = await Course.create({
      title,
      description,
      objectives: objectives || [],
      level,
      category,
      estimatedDuration,
      trainer,
      status: "draft",
      publishedAt: null,
    });

    await course.populate("trainer", trainerFields);

    return res.status(201).json({
      message: "Cours créé.",
      data: course,
    });
  } catch (error) {
    next(error);
  }
};

const updateAdminCourse = async (req, res, next) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({
        message: "Identifiant du cours invalide.",
      });
    }

    const course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({
        message: "Cours introuvable.",
      });
    }

    const {
      title,
      description,
      objectives,
      level,
      category,
      estimatedDuration,
      trainer,
    } = req.body;

    if (!(await isActiveTrainer(trainer))) {
      return res.status(400).json({
        message: "Choisissez un formateur actif.",
      });
    }

    course.title = title;
    course.description = description;
    course.objectives = objectives || [];
    course.level = level;
    course.category = category;
    course.estimatedDuration = estimatedDuration;
    course.trainer = trainer;

    await course.save();
    await course.populate("trainer", trainerFields);

    return res.status(200).json({
      message: "Cours modifié.",
      data: course,
    });
  } catch (error) {
    next(error);
  }
};

const changeAdminCourseStatus = async (req, res, next) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({
        message: "Identifiant du cours invalide.",
      });
    }

    const course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({
        message: "Cours introuvable.",
      });
    }

    const newStatus = req.body.status;

    if (course.status !== newStatus) {
      course.status = newStatus;

      if (newStatus === "published") {
        course.publishedAt = new Date();
      } else if (newStatus === "draft") {
        course.publishedAt = null;
      }

      await course.save();
    }

    await course.populate("trainer", trainerFields);

    return res.status(200).json({
      message: "Statut du cours confirmé.",
      data: course,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAdminCourses,
  createAdminCourse,
  updateAdminCourse,
  changeAdminCourseStatus,
};