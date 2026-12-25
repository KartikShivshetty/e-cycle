import { Request, Response, NextFunction } from 'express';
import { ZodSchema } from 'zod';

export function validateBody(schema: ZodSchema) {
  return (req: Request, res: Response, next: NextFunction) => {
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path.join('.') || 'form';
        if (!fieldErrors[key]) {
          fieldErrors[key] = issue.message;
        }
      }
      const firstMessage = parsed.error.issues[0]?.message || 'Invalid input fields.';
      return res.status(400).json({
        success: false,
        message: firstMessage,
        errors: fieldErrors,
      });
    }
    req.body = parsed.data;
    next();
  };
}
