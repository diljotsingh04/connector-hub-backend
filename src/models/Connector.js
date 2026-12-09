import mongoose from 'mongoose';
import { buildKeywords } from '../utils/search.js';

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
  attributes: { type: [attributeSchema], default: [] },
});

const connectorSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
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
