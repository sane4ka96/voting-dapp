"use client";

import { useState } from "react";
import { Address } from "@scaffold-ui/components";
import type { NextPage } from "next";
import { useAccount } from "wagmi";
import { useScaffoldReadContract, useScaffoldWriteContract, useTargetNetwork } from "~~/hooks/scaffold-eth";

const Home: NextPage = () => {
  const { address: connectedAddress, isConnected } = useAccount();
  const { targetNetwork } = useTargetNetwork();
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [statusMsg, setStatusMsg] = useState("");

  // Чтение счётчиков голосов
  const { data: votes, refetch } = useScaffoldReadContract({
    contractName: "SimpleVoting",
    functionName: "getVotes",
  });

  // Запись голоса
  const { writeContractAsync } = useScaffoldWriteContract({ contractName: "SimpleVoting" });

  const votesFor = votes ? votes[0] : 0n;
  const votesAgainst = votes ? votes[1] : 0n;

  const handleVote = async (support: boolean) => {
    setStatus("loading");
    setStatusMsg(support ? "Голосуем ЗА..." : "Голосуем ПРОТИВ...");
    try {
      await writeContractAsync({
        functionName: "vote",
        args: [support],
      });
      setStatus("success");
      setStatusMsg(support ? "Голос ЗА учтён ✅" : "Голос ПРОТИВ учтён ✅");
      await refetch();
    } catch (e: any) {
      setStatus("error");
      setStatusMsg(e?.shortMessage || e?.message || "Ошибка транзакции");
    }
  };

  return (
    <div className="flex items-center flex-col grow pt-10 px-5">
      <h1 className="text-4xl font-bold mb-2">🗳 Прозрачное голосование</h1>
      <p className="text-lg mb-6">Один адрес — один голос. Без возможности повторного голосования.</p>

      <div className="mb-6">
        <p className="font-medium">Подключённый адрес:</p>
        <Address address={connectedAddress} chain={targetNetwork} />
      </div>

      {/* Счётчики */}
      <div className="flex gap-8 mb-8">
        <div className="bg-base-100 border border-base-300 rounded-xl px-10 py-6 text-center">
          <p className="text-sm opacity-70">ЗА</p>
          <p className="text-4xl font-bold text-success">{votesFor.toString()}</p>
        </div>
        <div className="bg-base-100 border border-base-300 rounded-xl px-10 py-6 text-center">
          <p className="text-sm opacity-70">ПРОТИВ</p>
          <p className="text-4xl font-bold text-error">{votesAgainst.toString()}</p>
        </div>
      </div>

      {/* Кнопки */}
      <div className="flex gap-4 mb-6">
        <button
          className="btn btn-success btn-lg"
          disabled={!isConnected || status === "loading"}
          onClick={() => handleVote(true)}
        >
          Голосовать ЗА
        </button>
        <button
          className="btn btn-error btn-lg"
          disabled={!isConnected || status === "loading"}
          onClick={() => handleVote(false)}
        >
          Голосовать ПРОТИВ
        </button>
      </div>

      {/* Статус транзакции */}
      {status !== "idle" && (
        <div
          className={`alert ${
            status === "loading" ? "alert-info" : status === "success" ? "alert-success" : "alert-error"
          } max-w-md`}
        >
          {status === "loading" && <span className="loading loading-spinner"></span>}
          <span>{statusMsg}</span>
        </div>
      )}

      {!isConnected && <p className="text-sm opacity-70 mt-4">Подключите кошелёк MetaMask, чтобы голосовать.</p>}
    </div>
  );
};

export default Home;
