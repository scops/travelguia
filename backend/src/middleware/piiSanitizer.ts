import { NextFunction, Request, Response } from "express";
import sanitizeHtml from "sanitize-html";

const EMAIL_REGEX = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi;
const PHONE_REGEX = /(?:\+?\d{1,3}[\s.-]?)?(?:\(\d{3}\)|\d{3})[\s.-]?\d{3}[\s.-]?\d{4}/g;
const ADDRESS_REGEX = /\b\d{1,5}\s+(?:[A-Za-z0-9]+\s){0,4}(?:Street|St|Avenue|Ave|Road|Rd|Boulevard|Blvd|Lane|Ln|Way|Drive|Dr)\b/gi;

const PATTERNS: Array<{ regex: RegExp; placeholder: string }> = [
  { regex: EMAIL_REGEX, placeholder: "[email removed]" },
  { regex: PHONE_REGEX, placeholder: "[phone removed]" },
  { regex: ADDRESS_REGEX, placeholder: "[address removed]" },
];

const sanitizePlainText = (value: string): string => {
  let sanitized = sanitizeHtml(value, {
    allowedTags: [],
    allowedAttributes: {},
  });

  PATTERNS.forEach(({ regex, placeholder }) => {
    sanitized = sanitized.replace(regex, placeholder);
  });

  return sanitized.trim();
};

export const sanitizeBodyFields = (fields: string[]) =>
  (req: Request, _res: Response, next: NextFunction) => {
    if (!req.body) {
      return next();
    }

    fields.forEach((field) => {
      const raw = req.body[field];
      if (typeof raw === "string") {
        req.body[field] = sanitizePlainText(raw);
      }
    });

    next();
  };

export const scrubPII = sanitizePlainText;
