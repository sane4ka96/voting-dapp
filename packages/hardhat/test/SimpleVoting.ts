import { expect } from "chai";
import { network } from "hardhat";
import type { Abi_SimpleVoting } from "../generated/abis/SimpleVoting.js";
import { loadAndExecuteDeploymentsFromFiles } from "../rocketh/environment.js";

const { provider, networkHelpers, ethers } = await network.create();

// Фикстура: деплоим контракт один раз и переиспользуем в тестах
async function deployFixture() {
  const env = await loadAndExecuteDeploymentsFromFiles({ provider });
  const { address, abi } = env.get<Abi_SimpleVoting>("SimpleVoting");
  const simpleVoting = await ethers.getContractAt(abi, address);
  return { env, simpleVoting };
}

describe("SimpleVoting", function () {
  describe("Голосование", function () {
    // ТЕСТ 1 — write-функция: голос "За" увеличивает счётчик votesFor
    it("Should increase votesFor after voting support=true", async function () {
      const { simpleVoting } = await networkHelpers.loadFixture(deployFixture);

      // до голосования
      const [forBefore, againstBefore] = await simpleVoting.getVotes();
      expect(forBefore).to.equal(0n);
      expect(againstBefore).to.equal(0n);

      // голосуем "За"
      await simpleVoting.vote(true);

      // после голосования
      const [forAfter, againstAfter] = await simpleVoting.getVotes();
      expect(forAfter).to.equal(1n);
      expect(againstAfter).to.equal(0n);

      // и флаг hasVoted для нашего адреса стал true
      const [voter] = await ethers.getSigners();
      expect(await simpleVoting.hasVoted(voter.address)).to.equal(true);
    });

    // ТЕСТ 2 — событие Voted
    it("Should emit Voted event on vote", async function () {
      const { simpleVoting } = await networkHelpers.loadFixture(deployFixture);
      const [voter] = await ethers.getSigners();

      await expect(simpleVoting.vote(true)).to.emit(simpleVoting, "Voted").withArgs(voter.address, true);
    });

    // ТЕСТ 3 — require: повторное голосование должно revert
    it("Should revert when voting twice", async function () {
      const { simpleVoting } = await networkHelpers.loadFixture(deployFixture);

      // первый голос — успешно
      await simpleVoting.vote(true);

      // второй голос — ошибка "Already voted"
      await expect(simpleVoting.vote(false)).to.be.revertedWith("Already voted");
    });
  });
});
