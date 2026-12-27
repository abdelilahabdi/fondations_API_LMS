const express = require("express");

const authenticate = require("../middlewares/authenticate");
const { authorize } = require("../middlewares/authorize");
const validate = require("../middlewares/validate");
const { roles } = require("../consts/roles");

const {
  adminCourseSchema,
  courseStatusSchema,
} = require("../validators/adminCourseValidator");

const {
  getAdminCourses,
  createAdminCourse,
  updateAdminCourse,
  changeAdminCourseStatus,
} = require("../controllers/adminCourseController");

const router = express.Router();

router.use(authenticate, authorize(roles.ADMIN));

router.get("/", getAdminCourses);

router.post(
  "/",
  validate(adminCourseSchema),
  createAdminCourse
);

router.put(
  "/:id",
  validate(adminCourseSchema),
  updateAdminCourse
);

router.patch(
  "/:id/status",
  validate(courseStatusSchema),
  changeAdminCourseStatus
);

module.exports = router;