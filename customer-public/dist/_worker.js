/* Pages keeps the public URL while the standalone Worker owns the calculator UI. */
const ORIGIN = 'https://spower-customer-explorer.weiqianchan33.workers.dev';

export default {
  async fetch(request) {
    const target = new URL(request.url);
    const origin = new URL(ORIGIN);
    target.protocol = origin.protocol;
    target.hostname = origin.hostname;
    target.port = origin.port;
    return fetch(new Request(target, request));
  },
};
