import { Request, Response, NextFunction } from 'express';

export function ensureAdmin(
	req: Request,
	res: Response,
	next: NextFunction
) {
	if ((req.session as any) && (req.session as any).isAdmin) return next();
	return res.status(401).json({ message: 'Unauthorized' });
}
