import Ajv from 'ajv';
import addFormats from 'ajv-formats';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const cameras = require('./schemas/cameras.json');
const promo = require('./schemas/promo.json');
const reviews = require('./schemas/reviews.json');
const ajv = new Ajv({ allErrors: true });
addFormats(ajv);
const validators = {
  cameras: ajv.compile(cameras),
  promo: ajv.compile(promo),
  reviews: ajv.compile(reviews)
};
export function assertContract(kind: keyof typeof validators, value: unknown): void {
  const validate = validators[kind];
  if (!validate(value)) throw new Error(`Contract ${kind}: ${ajv.errorsText(validate.errors)}`);
}
