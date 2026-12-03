// Small field checkers shared by the top-level validator and every section kind.
// Each message names the field path and says what to write instead.

import { charCount } from './text.mjs';

export function checker(errors, warnings) {
  const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);
  return {
    errors,
    warnings,
    isObj,
    unknown(obj, allowed, where) {
      for (const key of Object.keys(obj)) {
        if (!allowed.includes(key)) errors.push(`${where}: unknown field "${key}" (allowed: ${allowed.join(', ')})`);
      }
    },
    text(obj, key, where, { max, required = false } = {}) {
      const v = obj[key];
      if (v === undefined) {
        if (required) errors.push(`${where}.${key} is required and must be non-empty text`);
        return false;
      }
      if (typeof v !== 'string' || (required && v.trim() === '')) {
        errors.push(`${where}.${key} must be ${required ? 'non-empty ' : ''}text`);
        return false;
      }
      if (max && charCount(v) > max) {
        errors.push(`${where}.${key} has ${charCount(v)} characters; the limit is ${max}`);
        return false;
      }
      return true;
    },
    num(obj, key, where, { min = -Infinity, max = Infinity, int = false, required = false } = {}) {
      const v = obj[key];
      if (v === undefined) {
        if (required) errors.push(`${where}.${key} is required`);
        return false;
      }
      if (typeof v !== 'number' || !Number.isFinite(v) || (int && !Number.isInteger(v))) {
        errors.push(`${where}.${key} must be ${int ? 'a whole number' : 'a number'}`);
        return false;
      }
      if (v < min || v > max) {
        errors.push(`${where}.${key} is ${v}; use ${min === -Infinity ? `at most ${max}` : max === Infinity ? `at least ${min}` : `${min} to ${max}`}`);
        return false;
      }
      return true;
    },
    bool(obj, key, where) {
      if (obj[key] !== undefined && typeof obj[key] !== 'boolean') errors.push(`${where}.${key} must be true or false`);
    },
    oneOf(obj, key, where, list) {
      const v = obj[key];
      if (v === undefined) return false;
      if (!list.includes(v)) {
        errors.push(`${where}.${key} is ${JSON.stringify(v)}; use one of: ${list.join(', ')}`);
        return false;
      }
      return true;
    },
    list(obj, key, where, { min = 0, max = Infinity, required = false } = {}) {
      const v = obj[key];
      if (v === undefined) {
        if (required) errors.push(`${where}.${key} is required: a list with at least ${Math.max(min, 1)} item${min > 1 ? 's' : ''}`);
        return null;
      }
      if (!Array.isArray(v)) {
        errors.push(`${where}.${key} must be a list`);
        return null;
      }
      if (v.length < min || v.length > max) {
        errors.push(`${where}.${key} has ${v.length} item${v.length === 1 ? '' : 's'}; use ${min} to ${max}`);
        return null;
      }
      return v;
    },
  };
}
