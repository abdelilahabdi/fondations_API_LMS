const Course = require("../models/Course");
const Module = require("../models/Module");
const Resource = require("../models/Resource");
const Enrollment = require("../models/Enrollment");
const ModuleProgress = require("../models/ModuleProgress");
const ResourceProgress = require("../models/ResourceProgress");

async function getProgram(courseId, includeDrafts = false) {
  const filter = { course: courseId };
  if (!includeDrafts) filter.status = "published";
  const modules = await Module.find(filter).sort({ order: 1 }).lean();
  const resources = await Resource.find({ module: { $in: modules.map(item => item._id) } })
    .select("module title type order originalName").sort({ order: 1, _id: 1 }).lean();
  const byModule = new Map();
  for (const resource of resources) {
    const key = String(resource.module);
    if (!byModule.has(key)) byModule.set(key, []);
    byModule.get(key).push({
      _id: resource._id, type: resource.type, order: resource.order,
      title: resource.title || resource.originalName || "Ressource " + resource.order,
    });
  }
  return modules.map(item => ({ ...item, resources: byModule.get(String(item._id)) || [] }));
}

async function learnerProgram(courseId, learnerId) {
  const enrollment = await Enrollment.exists({
    course: courseId, learner: learnerId, status: { $in: ["active", "completed"] },
  });
  if (!enrollment) throw Object.assign(new Error("Inscription requise."), { status: 403 });
  const modules = await getProgram(courseId);
  const completed = await ModuleProgress.distinct("module", {
    learner: learnerId, module: { $in: modules.map(item => item._id) }, status: "completed",
  });
  const done = new Set(completed.map(String));
  const consulted = await ResourceProgress.distinct("resource", {
    learner: learnerId, consulted: true,
    resource: { $in: modules.flatMap(item => item.resources.map(resource => resource._id)) },
  });
  const read = new Set(consulted.map(String));
  let locked = false;
  for (const item of modules) {
    for (const resource of item.resources) resource.consulted = read.has(String(resource._id));
    if (locked) item.state = "locked";
    else if (done.has(String(item._id))) item.state = "completed";
    else {
      item.state = item.resources.some(resource => resource.consulted) ? "in_progress" : "accessible";
      locked = true;
    }
  }
  return modules;
}

async function checkModuleAccess(user, item, editing = false) {
  if (!item) throw Object.assign(new Error("Module introuvable."), { status: 404 });
  if (user.role === "trainer" && await Course.exists({ _id: item.course, trainer: user.id })) return;
  if (!editing && user.role === "learner") {
    const program = await learnerProgram(item.course, user.id);
    const current = program.find(entry => String(entry._id) === String(item._id));
    if (current && current.state !== "locked") return;
  }
  throw Object.assign(new Error("Module verrouillé ou accès refusé."), { status: 403 });
}

module.exports = { getProgram, learnerProgram, checkModuleAccess };
