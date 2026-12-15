import { deployScript, artifacts } from "../rocketh/deploy.js";

export default deployScript(
  async env => {
    const { deployer } = env.namedAccounts;

    const simpleVoting = await env.deploy("SimpleVoting", {
      account: deployer,
      artifact: artifacts.SimpleVoting,
      args: [],
    });

    const votes = await env.read(simpleVoting, { functionName: "getVotes" });
    console.log("🗳 Initial votes (for, against):", votes);
  },
  {
    tags: ["SimpleVoting"],
  },
);
