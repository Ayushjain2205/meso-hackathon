"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAccount } from "wagmi";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { BrutalButton } from "@/components/brutal/BrutalButton";
import { ConnectButton } from "@/components/wallet/ConnectButton";
import Link from "next/link";

const EMOJIS = ["🎯", "🍕", "🏀", "✈️", "🎮", "🍻"];

export default function CreateRoomPage() {
  const router = useRouter();
  const { address, isConnected } = useAccount();
  const createRoom = useMutation(api.rooms.create);
  const [name, setName] = useState("");
  const [emoji, setEmoji] = useState("🎯");
  const [loading, setLoading] = useState(false);

  async function handleCreate() {
    if (!address || !name.trim()) return;
    setLoading(true);
    try {
      const { inviteCode } = await createRoom({
        name: name.trim(),
        hostAddress: address,
        emoji,
      });
      router.push(`/room/${inviteCode}`);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-paper px-4 py-8 max-w-md mx-auto flex flex-col gap-6">
      <div className="flex justify-between items-center">
        <Link href="/" className="font-sans text-sm font-semibold underline">
          ← Back
        </Link>
        <ConnectButton />
      </div>

      <h1 className="font-display text-3xl">Start a room</h1>

      {!isConnected ? (
        <p className="font-sans text-sm">Connect your wallet to create a room.</p>
      ) : (
        <div className="brutal-card flex flex-col gap-4">
          <label className="font-sans text-sm font-semibold uppercase">Room name</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Hackathon Table"
            className="border-[3px] border-ink rounded-brutal px-3 py-2 bg-white font-sans"
          />

          <label className="font-sans text-sm font-semibold uppercase">Emoji</label>
          <div className="flex gap-2 flex-wrap">
            {EMOJIS.map((e) => (
              <button
                key={e}
                type="button"
                onClick={() => setEmoji(e)}
                className={`text-2xl w-12 h-12 border-[3px] border-ink rounded-brutal ${
                  emoji === e ? "bg-pop-yellow shadow-brutal" : "bg-white"
                }`}
              >
                {e}
              </button>
            ))}
          </div>

          <BrutalButton
            className="w-full mt-2"
            disabled={!name.trim() || loading}
            onClick={handleCreate}
          >
            {loading ? "Creating…" : "Create room"}
          </BrutalButton>
        </div>
      )}
    </main>
  );
}
