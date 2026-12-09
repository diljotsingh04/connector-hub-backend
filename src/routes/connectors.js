import { Router } from 'express';
import Connector from '../models/Connector.js';
import { buildKeywords, nodeMatchCount, queryFilter, queryTerms } from '../utils/search.js';
import { sampleConnectors } from '../data/sample.js';
import { deleteImages, imageIdsOf } from '../config/cloudinary.js';
import { parseConnectorRequest, saveWithImages } from '../middleware/imageUpload.js';

const router = Router();

function pick(body = {}) {
  const clean = (list) =>
    (Array.isArray(list) ? list : [])
      .map((a) => ({ key: String(a?.key ?? '').trim(), value: String(a?.value ?? '').trim() }))
      .filter((a) => a.key);
  const image = (v) => (typeof v === 'string' && v.trim() ? v.trim() : undefined);
  return {
    name: body.name,
    image: image(body.image),
    attributes: clean(body.attributes),
    parts: (Array.isArray(body.parts) ? body.parts : []).map((p) => ({
      ...(p?._id ? { _id: p._id } : {}),
      type: p?.type,
      name: p?.name,
      image: image(p?.image),
      attributes: clean(p?.attributes),
    })),
  };
}

// GET /api/connectors?q=&page=&limit=   list + search
router.get('/', async (req, res, next) => {
  try {
    const started = performance.now();
    const terms = queryTerms(req.query.q);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 20, 1), 100);
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const filter = queryFilter(terms);

    const [items, total] = await Promise.all([
      Connector.find(filter)
        .sort(terms.length ? { name: 1 } : { updatedAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      terms.length ? Connector.countDocuments(filter) : Connector.estimatedDocumentCount(),
    ]);

    // Highlight the nodes matching the most query terms ("lead 18" -> the part whose lead time is 18).
    const results = items.map((c) => {
      if (!terms.length) return c;
      const nodes = [{ id: 'parent', n: nodeMatchCount(c, terms) }, ...c.parts.map((p) => ({ id: String(p._id), n: nodeMatchCount(p, terms) }))];
      const best = Math.max(...nodes.map((x) => x.n));
      const hits = nodes.filter((x) => x.n > 0 && x.n === best).map((x) => x.id);
      return { ...c, match: { parent: hits.includes('parent'), partIds: hits.filter((id) => id !== 'parent') } };
    });

    res.json({ items: results, total, page, limit, tookMs: Math.round(performance.now() - started) });
  } catch (err) {
    next(err);
  }
});

// GET /api/connectors/suggestions  known attribute keys and part types, for form autocomplete
router.get('/suggestions', async (req, res, next) => {
  try {
    const [keys, partKeys, types] = await Promise.all([
      Connector.distinct('attributes.key'),
      Connector.distinct('parts.attributes.key'),
      Connector.distinct('parts.type'),
    ]);
    res.json({ attributeKeys: [...new Set([...keys, ...partKeys])].sort(), partTypes: types.sort() });
  } catch (err) {
    next(err);
  }
});

// POST /api/connectors/bulk  seed many connectors at once: body is an array or { connectors: [...] }
router.post('/bulk', async (req, res, next) => {
  try {
    const list = Array.isArray(req.body) ? req.body : req.body?.connectors;
    if (!Array.isArray(list) || !list.length) {
      return res.status(400).json({ message: 'Send a JSON array of connectors.' });
    }
    if (list.length > 5000) return res.status(400).json({ message: 'At most 5000 connectors per import.' });

    const docs = list.map((raw, i) => {
      const doc = new Connector(pick(raw));
      const error = doc.validateSync();
      if (error) {
        const e = new Error(`Item ${i + 1}: ${Object.values(error.errors)[0].message}`);
        e.status = 400;
        throw e;
      }
      doc.searchKeywords = buildKeywords(doc);
      return doc;
    });
    const inserted = await Connector.insertMany(docs, { lean: true });
    res.status(201).json({ inserted: inserted.length });
  } catch (err) {
    next(err);
  }
});

// POST /api/connectors/sample  load the built-in sample data
router.post('/sample', async (req, res, next) => {
  try {
    const inserted = await Connector.create(sampleConnectors);
    res.status(201).json({ inserted: inserted.length });
  } catch (err) {
    next(err);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const connector = await Connector.findById(req.params.id).lean();
    if (!connector) return res.status(404).json({ message: 'Connector not found' });
    res.json(connector);
  } catch (err) {
    next(err);
  }
});

// POST /api/connectors  JSON, or multipart with images (see middleware/imageUpload.js)
router.post('/', parseConnectorRequest, async (req, res, next) => {
  try {
    const connector = await saveWithImages(new Connector(pick(req.body)), req.images);
    const { searchKeywords, ...rest } = connector.toObject();
    res.status(201).json(rest);
  } catch (err) {
    next(err);
  }
});

router.put('/:id', parseConnectorRequest, async (req, res, next) => {
  try {
    const connector = await Connector.findById(req.params.id);
    if (!connector) return res.status(404).json({ message: 'Connector not found' });
    const before = imageIdsOf(connector);
    connector.set(pick(req.body));
    await saveWithImages(connector, req.images);
    // Remove images that were replaced or removed in this edit.
    const after = new Set(imageIdsOf(connector));
    deleteImages(before.filter((id) => !after.has(id)));
    const { searchKeywords, ...rest } = connector.toObject();
    res.json(rest);
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const connector = await Connector.findByIdAndDelete(req.params.id);
    if (!connector) return res.status(404).json({ message: 'Connector not found' });
    deleteImages(imageIdsOf(connector));
    res.json({ message: 'Deleted' });
  } catch (err) {
    next(err);
  }
});

export default router;
