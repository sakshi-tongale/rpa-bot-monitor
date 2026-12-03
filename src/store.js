// Simple JSON-file storage layer.
// Kept behind a small class so it can be swapped for MySQL / PostgreSQL / MongoDB later
// without touching the routes or report logic.
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { randomUUID } from 'node:crypto';

export class Store {
  constructor(filePath) {
    this.filePath = filePath;
  }

  async #read() {
    try {
      return JSON.parse(await fs.readFile(this.filePath, 'utf8'));
    } catch (err) {
      if (err.code === 'ENOENT') return { bots: [] };
      throw err;
    }
  }

  async #write(data) {
    await fs.mkdir(path.dirname(this.filePath), { recursive: true });
    await fs.writeFile(this.filePath, JSON.stringify(data, null, 2));
  }

  async listBots() {
    return (await this.#read()).bots;
  }

  async getBot(id) {
    return (await this.listBots()).find((b) => b.id === id) ?? null;
  }

  async addBot({ name, owner, process, manualMinutesPerRun }) {
    const data = await this.#read();
    const bot = {
      id: randomUUID(),
      name,
      owner,
      process,
      manualMinutesPerRun,
      createdAt: new Date().toISOString(),
      runs: [],
    };
    data.bots.push(bot);
    await this.#write(data);
    return bot;
  }

  async addRun(botId, run) {
    const data = await this.#read();
    const bot = data.bots.find((b) => b.id === botId);
    if (!bot) return null;
    const entry = { id: randomUUID(), at: new Date().toISOString(), ...run };
    bot.runs.push(entry);
    await this.#write(data);
    return entry;
  }
}
