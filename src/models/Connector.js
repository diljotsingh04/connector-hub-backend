import mongoose from 'mongoose';
import { buildKeywords } from '../utils/search.js';
import { isValidImageId } from '../config/cloudinary.js';

// Optional Cloudinary public ID, e.g. "connector-hub/k3j2h1". The URL is built by the frontend.
const imageField = {
  type: String,
  default: undefined,
  validate: { validator: (v) => v == null || isValidImageId(v), message: 'Invalid image id' },
};

const attributeSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, trim: true },
    value: { type: String, default: '', trim: true },
  },
  { _id: false }
);

const partSchema = new mongoose.Schema({
  type: { type: String, required: true, trim: true }, // e.g. Mating Connector, Pin, Crimping Tool
  name: { type: String, required: true, trim: true }, // part number / name
  image: imageField,
  attributes: { type: [attributeSchema], default: [] },
});

const connectorSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    image: imageField,
    attributes: { type: [attributeSchema], default: [] },
    parts: { type: [partSchema], default: [] },
    searchKeywords: { type: [String], select: false },
  },
  { timestamps: true }
);

connectorSchema.index({ searchKeywords: 1 });
connectorSchema.index({ updatedAt: -1 });
connectorSchema.index({ name: 1 });

connectorSchema.pre('validate', function setKeywords() {
  this.searchKeywords = buildKeywords(this);
});

export default mongoose.model('Connector', connectorSchema);
