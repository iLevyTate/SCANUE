import { createAssistants } from './pfc.js';

class SCAN {
  constructor() {
    this.agents = null;
  }

  async initialize() {
    this.agents = await createAssistants();
  }

  async processInput(input) {
    if (!this.agents) {
      await this.initialize();
    }
    return this.agents.QLearning(input);
  }

  unifyResults(results) {
    return Object.entries(results)
      .map(([agent, output]) => `${agent}:\n${output}`)
      .join('\n\n');
  }
}

export default SCAN;
