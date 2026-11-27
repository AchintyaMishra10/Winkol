import { createServer } from 'node:http';
import { Readable } from 'node:stream';
import './build.mjs';
const {default: worker} = await import('./dist/server/index.js');
const args = process.argv.slice(2);
const portFlag = args.indexOf('--port');
const port = Number(portFlag >= 0 ? args[portFlag + 1] : process.env.PORT || 3000);
createServer(async (input, output) => {
  try {
    const init = { method: input.method, headers: input.headers };
    if (!['GET', 'HEAD'].includes(input.method)) {
      init.body = Readable.toWeb(input);
      init.duplex = 'half';
    }
    const response = await worker.fetch(new Request(new URL(input.url, 'http://localhost').href, init));
    output.writeHead(response.status, Object.fromEntries(response.headers));
    output.end(Buffer.from(await response.arrayBuffer()));
  } catch {
    output.writeHead(500);
    output.end('Preview request failed.');
  }
}).listen(port, '0.0.0.0', () => console.log('Preview listening on port', port));
