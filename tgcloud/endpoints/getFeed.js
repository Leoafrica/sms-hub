import { zenexFeed } from '../lib/zenex.js';

export default async function () {
  const result = await zenexFeed();

  return result.data || [];
}
