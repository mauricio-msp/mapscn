import { createReadStream, existsSync } from 'node:fs'
import { createServer } from 'node:http'
import { join } from 'node:path'

createServer((request, response) => {
  const file = join('public', new URL(request.url!, 'http://localhost').pathname)

  if (!existsSync(file)) {
    response.writeHead(404).end()

    return
  }

  response.writeHead(200, { 'content-type': 'application/json' })
  createReadStream(file).pipe(response)
}).listen(Number(process.argv[2]))
