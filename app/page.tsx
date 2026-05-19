"use client";

import Link from "next/link";
import { ConnectButton } from "@/components/wallet/ConnectButton";
import { BrutalButton } from "@/components/brutal/BrutalButton";
import { MezoBadge } from "@/components/MezoBadge";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function Home() {
  const router = useRouter();
  const [joinCode, setJoinCode] = useState("");

  return (
    <main className="min-h-screen bg-paper px-4 py-8 max-w-md mx-auto flex flex-col gap-8">
      <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-40">
        <div className="absolute top-16 left-4 w-16 h-16 bg-pop-yellow border-[3px] border-ink -rotate-6" />
        <div className="absolute top-32 right-8 w-12 h-12 bg-pop-pink border-[3px] border-ink rotate-12" />
      </div>

      <header className="flex justify-between items-start relative z-10">
        <div>
          <h1 className="font-display text-4xl text-ink leading-none">
            CALL <span className="text-pop-coral">IT</span>
          </h1>
          <p className="font-sans text-sm text-ink/70 mt-2 max-w-xs">
            Call it with your crew. Stake a few bucks.
          </p>
        </div>
        <div className="flex flex-col items-end gap-2">
          <ConnectButton />
          <MezoBadge />
        </div>
      </header>

      <section className="flex flex-col gap-3 relative z-10">
        <Link href="/room/create">
          <BrutalButton variant="primary" className="w-full text-lg">
            Start a room
          </BrutalButton>
        </Link>

        <div className="brutal-card p-4 flex flex-col gap-3">
          <label className="font-sans text-sm font-semibold uppercase">
            Join with code
          </label>
          <input
            value={joinCode}
            onChange={(e) => setJoinCode(e.target.value.toLowerCase())}
            placeholder="xK9m2"
            className="w-full border-[3px] border-ink rounded-brutal px-3 py-2 font-mono bg-white"
          />
          <BrutalButton
            variant="secondary"
            className="w-full"
            disabled={joinCode.length < 4}
            onClick={() => router.push(`/room/${joinCode.trim()}`)}
          >
            Join room
          </BrutalButton>
        </div>
      </section>

      <p className="text-center text-xs text-ink/50 font-sans relative z-10">
        Stable dollars on Mezo testnet · MUSD
      </p>
    </main>
  );
}
