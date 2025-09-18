import express, { Request, Response, NextFunction } from 'express';
import Article from '../models/Article';
import { ensureAdmin } from '../middleware/auth';

const router = express.Router();

// GET /api/articles
router.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Number(req.query.limit) || 10);
    const skip = (page - 1) * limit;
    const query = { published: true };
    const total = await Article.countDocuments(query);
    const articles = await Article.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);
    res.json({ data: articles, meta: { total, page, limit } });
  } catch (err) {
    next(err);
  }
});

// GET /api/articles/:id
router.get('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const a = await Article.findById(req.params.id);
    if (!a) return res.status(404).json({ message: 'Not found' });
    res.json(a);
  } catch (err) {
    next(err);
  }
});

// POST /api/articles (admin only)
router.post('/', ensureAdmin, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { title, content, excerpt, author, published } = req.body;
    const article = await Article.create({
      title,
      content,
      excerpt,
      author,
      published,
    });
    res.status(201).json(article);
  } catch (err) {
    next(err);
  }
});

// PUT /api/articles/:id
router.put('/:id', ensureAdmin, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const article = await Article.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!article) return res.status(404).json({ message: 'Not found' });
    res.json(article);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/articles/:id
router.delete('/:id', ensureAdmin, async (req: Request, res: Response, next: NextFunction) => {
  try {
    await Article.findByIdAndDelete(req.params.id);
    res.json({ message: 'Deleted' });
  } catch (err) {
    next(err);
  }
});

export default router;
