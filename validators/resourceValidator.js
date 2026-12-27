const { z } = require("zod");

const fields = {
  title: z.string().trim().min(1).optional(),
  order: z.number().int().positive(),
};

const createResourceSchema = z.discriminatedUnion("type", [
  z.object({ ...fields, type: z.literal("text"), text: z.string().trim().min(1) }).strict(),
  z.object({
    ...fields,
    type: z.enum(["video", "document", "link"]),
    url: z.url({ protocol: /^https?$/ }),
  }).strict(),
]);

const uploadResourceSchema = z
  .object({
    title: fields.title,
    order: z.coerce.number().int().positive(),
  })
  .strict();

module.exports = { createResourceSchema, uploadResourceSchema };
