const express = require("express");
const authenticate = require("../middlewares/authenticate");
const { authorize } = require("../middlewares/authorize");
const { roles } = require("../consts/roles");

const {
  getUsers,
  createUser,
  updateUser,
} = require("../controllers/userController");

const router = express.Router();

router.use(authenticate, authorize(roles.ADMIN));

router.get("/", getUsers);
router.post("/", createUser);
router.put("/:id", updateUser);

module.exports = router;