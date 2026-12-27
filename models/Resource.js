const mongoose = require("mongoose");

const resourceSchema = new mongoose.Schema(
  {
    module: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Module",
      required: true
    },

    title: { type: String, trim: true },
    text: { type: String, trim: true },
    type: {
      type: String,
      enum: ["video", "document", "image", "link", "text"],
      required: true
    },

    url: {
      type: String,
      required() { return this.type !== "text"; }
    },

    originalName: {
      type: String
    },

    size: {
      type: Number
    },

    order: {
      type: Number,
      required: true
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Resource", resourceSchema);
