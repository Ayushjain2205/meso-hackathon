"use client";

import { use, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useAccount } from "wagmi";
import { useMutation, useQuery, useAction } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { ConnectButton } from "@/components/wallet/ConnectButton";
import { PotDisplay } from "@/components/brutal/PotDisplay";
import { SideTile } from "@/components/brutal/SideTile";
import { AmountChip } from "@/components/brutal/AmountChip";
import { BrutalButton } from "@/components/brutal/BrutalButton";
import { BrutalCard } from "@/components/brutal/BrutalCard";
import { MezoBadge } from "@/components/MezoBadge";
import { formatUsd, parseUsd } from "@/lib/format";
import { hashQuestion } from "@/lib/question";
import { isEscrowConfigured } from "@/lib/contracts";
import { useCreateCall, usePlaceBet, useSettle } from "@/hooks/useCallItContract";
import { useMusdBalance } from "@/hooks/useMusdBalance";

export default function RoomPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = use(params);
  const { address, isConnected } = useAccount();
  const data = useQuery(api.rooms.getByInvite, { inviteCode: code });
  const joinRoom = useMutation(api.members.join);
  const createCallDb = useMutation(api.calls.create);
  const markSettled = useMutation(api.calls.markSettled);
  const confirmBet = useAction(api.betsActions.confirm);
  const { createCall: createCallOnChain } = useCreateCall();
  const { placeBet, isPending: betPending } = usePlaceBet();
  const { settle, isPending: settlePending, isSuccess: settleSuccess } =
    useSettle();
  const { balance, refetch: refetchBalance } = useMusdBalance();

  const [showBet, setShowBet] = useState(false);
  const [side, setSide] = useState<0 | 1>(0);
  const [amount, setAmount] = useState(3);
  const [showNewCall, setShowNewCall] = useState(false);
  const [question, setQuestion] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [winBanner, setWinBanner] = useState(false);

  const room = data?.room;
  const activeCall = data?.activeCall;
  const bets = data?.bets ?? [];

  const isHost =
    address &&
    room &&
    address.toLowerCase() === room.hostAddress.toLowerCase();

  const totalPotWei = useMemo(() => {
    if (!activeCall) return "0";
    return (
      BigInt(activeCall.yesPoolWei) + BigInt(activeCall.noPoolWei)
    ).toString();
  }, [activeCall]);

  useEffect(() => {
    if (room && address) {
      joinRoom({ roomId: room._id, userAddress: address });
    }
  }, [room?._id, address, joinRoom]);

  useEffect(() => {
    if (settleSuccess) {
      refetchBalance();
    }
  }, [settleSuccess, refetchBalance]);

  async function handleCreateCall() {
    if (!address || !room || !question.trim()) return;
    setError(null);
    const closesAt = Date.now() + 24 * 60 * 60 * 1000;
    const qHash = hashQuestion(question);

    if (!isEscrowConfigured()) {
      await createCallDb({
        roomId: room._id,
        chainCallId: Date.now(),
        question: question.trim(),
        questionHash: qHash,
        closesAt,
      });
      setShowNewCall(false);
      setQuestion("");
      return;
    }

    try {
      const chainCallId = await createCallOnChain(question.trim(), closesAt);

      await createCallDb({
        roomId: room._id,
        chainCallId,
        question: question.trim(),
        questionHash: qHash,
        closesAt,
      });
      setShowNewCall(false);
      setQuestion("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to create call");
    }
  }

  async function handleBet() {
    if (!address || !activeCall) return;
    setError(null);
    const amountWei = parseUsd(amount);
    try {
      const txHash = await placeBet(
        activeCall.chainCallId,
        side,
        amountWei
      );
      if (txHash && activeCall._id) {
        await confirmBet({
          txHash,
          callId: activeCall._id as Id<"calls">,
          userAddress: address,
          side,
          amountWei: amountWei.toString(),
        });
      }
      setShowBet(false);
      refetchBalance();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Bet failed");
    }
  }

  async function handleSettle(winningSide: 0 | 1) {
    if (!activeCall) return;
    setError(null);
    try {
      if (isEscrowConfigured()) {
        await settle(activeCall.chainCallId, winningSide);
      }
      await markSettled({
        callId: activeCall._id as Id<"calls">,
        winningSide,
      });
      if (
        address &&
        bets.some(
          (b) =>
            b.userAddress === address.toLowerCase() &&
            b.side === winningSide
        )
      ) {
        setWinBanner(true);
      }
      refetchBalance();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Settle failed");
    }
  }

  if (data === undefined) {
    return (
      <main className="min-h-screen bg-paper p-8 text-center font-sans">
        Loading room…
      </main>
    );
  }

  if (!room) {
    return (
      <main className="min-h-screen bg-paper p-8 max-w-md mx-auto">
        <p className="font-display text-xl">Room not found</p>
        <Link href="/" className="underline font-sans text-sm mt-4 block">
          Go home
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-paper px-4 py-6 max-w-md mx-auto flex flex-col gap-4 pb-24">
      <div className="flex justify-between items-start gap-2">
        <div>
          <p className="font-mono text-xs bg-pop-blue inline-block border-[2px] border-ink px-2 py-0.5">
            call.it/r/{code}
          </p>
          <h1 className="font-display text-2xl mt-2 flex items-center gap-2">
            <span>{room.emoji}</span> {room.name}
          </h1>
        </div>
        <div className="flex flex-col items-end gap-1">
          <ConnectButton />
          <MezoBadge />
        </div>
      </div>

      {winBanner && (
        <div className="brutal-card bg-pop-lime p-4 text-center">
          <p className="font-display text-2xl">YOU CALLED IT</p>
          <button
            type="button"
            className="font-sans text-sm underline mt-2"
            onClick={() => setWinBanner(false)}
          >
            dismiss
          </button>
        </div>
      )}

      {activeCall ? (
        <>
          <PotDisplay totalWei={totalPotWei} />
          <BrutalCard>
            <p className="font-sans font-bold text-lg">{activeCall.question}</p>
            <p className="font-sans text-xs text-ink/60 mt-1">
              {activeCall.status === "open" ? "Open for bets" : "Settled"}
            </p>
          </BrutalCard>

          {activeCall.status === "open" && isConnected && (
            <div className="flex gap-2">
              <SideTile
                label="YES"
                side="yes"
                selected={side === 0 && showBet}
                onClick={() => {
                  setSide(0);
                  setShowBet(true);
                }}
              />
              <SideTile
                label="NO"
                side="no"
                selected={side === 1 && showBet}
                onClick={() => {
                  setSide(1);
                  setShowBet(true);
                }}
              />
            </div>
          )}

          {isHost && activeCall.status === "open" && (
            <div className="flex gap-2">
              <BrutalButton
                variant="lime"
                className="flex-1"
                disabled={settlePending}
                onClick={() => handleSettle(0)}
              >
                Yes won
              </BrutalButton>
              <BrutalButton
                variant="pink"
                className="flex-1"
                disabled={settlePending}
                onClick={() => handleSettle(1)}
              >
                No won
              </BrutalButton>
            </div>
          )}

          <BrutalCard className="space-y-2">
            <p className="font-sans text-xs font-bold uppercase">Activity</p>
            {bets.length === 0 ? (
              <p className="font-sans text-sm text-ink/50">No bets yet — call it!</p>
            ) : (
              bets.map((b) => (
                <div
                  key={b._id}
                  className="flex justify-between font-sans text-sm border-b border-ink/10 pb-1"
                >
                  <span>
                    {b.userAddress.slice(0, 6)}…{b.userAddress.slice(-4)}
                  </span>
                  <span className="font-bold">
                    {b.side === 0 ? "YES" : "NO"} · {formatUsd(b.amountWei)}
                  </span>
                </div>
              ))
            )}
          </BrutalCard>
        </>
      ) : (
        <BrutalCard>
          <p className="font-sans text-sm">No active call yet.</p>
          {isHost && (
            <BrutalButton
              className="w-full mt-3"
              onClick={() => setShowNewCall(true)}
            >
              New call
            </BrutalButton>
          )}
        </BrutalCard>
      )}

      {isHost && activeCall && (
        <BrutalButton variant="secondary" onClick={() => setShowNewCall(true)}>
          New call
        </BrutalButton>
      )}

      {isHost && showNewCall && (
        <div className="fixed inset-0 bg-ink/40 flex items-end z-50">
          <div className="bg-paper w-full max-w-md mx-auto brutal-card rounded-b-none p-4 flex flex-col gap-3">
            <p className="font-display text-xl">New call</p>
            <input
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Pizza before 8?"
              className="border-[3px] border-ink rounded-brutal px-3 py-2 bg-white w-full font-sans"
            />
            <BrutalButton onClick={handleCreateCall}>Create on-chain</BrutalButton>
            <button
              type="button"
              className="font-sans text-sm underline"
              onClick={() => setShowNewCall(false)}
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {showBet && (
        <div className="fixed inset-0 bg-ink/40 flex items-end z-50">
          <div className="bg-paper w-full max-w-md mx-auto brutal-card rounded-b-none p-4 flex flex-col gap-4">
            <p className="font-display text-xl">
              Call it — ${amount} on {side === 0 ? "YES" : "NO"}
            </p>
            <div className="flex justify-center gap-3">
              {[1, 3, 5].map((a) => (
                <AmountChip
                  key={a}
                  amount={a}
                  selected={amount === a}
                  onClick={() => setAmount(a)}
                />
              ))}
            </div>
            <BrutalButton disabled={betPending} onClick={handleBet}>
              {betPending ? "Confirm in wallet…" : "Confirm bet"}
            </BrutalButton>
            <button
              type="button"
              className="font-sans text-sm underline"
              onClick={() => setShowBet(false)}
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {error && (
        <p className="brutal-card bg-pop-coral text-sm font-sans p-3">{error}</p>
      )}

      {balance !== undefined && (
        <p className="text-center text-xs font-sans text-ink/50">
          Your balance: {formatUsd(balance)}
        </p>
      )}

      {!isEscrowConfigured() && (
        <p className="text-xs text-center font-sans text-pop-coral">
          Set NEXT_PUBLIC_ESCROW after deploying CallItEscrow
        </p>
      )}
    </main>
  );
}
