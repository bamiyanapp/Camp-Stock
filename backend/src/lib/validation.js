import { ValidationError } from "./errors.js";

// API入力の検証を1箇所にまとめる（issue #577）。検証ライブラリは導入せず、
// 失敗時はValidationError（400）を投げる純粋関数だけを置く。
// 既存データが上限を超えていても読み取りには影響しない（検証は書き込み時のみ）。

export function requireObject(body) {
  if (body === null || typeof body !== "object" || Array.isArray(body)) {
    throw new ValidationError("request body must be an object");
  }
  return body;
}

export function requireString(value, field, { max } = {}) {
  if (typeof value !== "string" || !value.trim()) {
    throw new ValidationError(`${field} is required`);
  }
  const trimmed = value.trim();
  if (max !== undefined && trimmed.length > max) {
    throw new ValidationError(`${field} must be at most ${max} characters`);
  }
  return trimmed;
}

// 省略・null・空文字はnull。それ以外は文字列かつ上限以下であること。
export function optionalString(value, field, { max } = {}) {
  if (value === undefined || value === null || value === "") {
    return null;
  }
  if (typeof value !== "string") {
    throw new ValidationError(`${field} must be a string`);
  }
  const trimmed = value.trim();
  if (!trimmed) {
    return null;
  }
  if (max !== undefined && trimmed.length > max) {
    throw new ValidationError(`${field} must be at most ${max} characters`);
  }
  return trimmed;
}

// 省略・null・空文字はnull。それ以外はYYYY-MM-DD形式で実在する日付であること。
export function optionalDate(value, field) {
  if (value === undefined || value === null || value === "") {
    return null;
  }
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new ValidationError(`${field} must be a date in YYYY-MM-DD format`);
  }
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    throw new ValidationError(`${field} must be a valid date`);
  }
  return value;
}

export function requireBoolean(value, field) {
  if (typeof value !== "boolean") {
    throw new ValidationError(`${field} must be a boolean`);
  }
  return value;
}

// 省略時はfallback。指定されている場合は真偽値であること。
export function optionalBoolean(value, field, fallback) {
  if (value === undefined) {
    return fallback;
  }
  return requireBoolean(value, field);
}
