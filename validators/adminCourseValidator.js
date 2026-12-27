const { z } = require("zod");
const { createCourseSchema } = require("./courseValidator");

const adminCourseSchema = createCourseSchema.extend({
  trainer: z
    .string()
    .regex(/^[a-fA-F0-9]{24}$/, "Identifiant du formateur invalide"),
});

const courseStatusSchema = z
  .object({
    status: z.enum(["draft", "published", "archived"]),
  })
  .strict();

module.exports = {
  adminCourseSchema,
  courseStatusSchema,
};