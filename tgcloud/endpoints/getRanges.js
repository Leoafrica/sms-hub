import { zenex } from '../lib/zenex.js';

export default async function () {
  const result = await zenex('/v1/active-ranges');

  if (!result.success) {
    throw new Error('Unable to load number ranges');
  }

  return result.data?.active_ranges || [];
}
