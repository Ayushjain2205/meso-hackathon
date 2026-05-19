"use client";

import { ConnectButton as RainbowConnect } from "@rainbow-me/rainbowkit";

export function ConnectButton() {
  return (
    <RainbowConnect.Custom>
      {({
        account,
        chain,
        openAccountModal,
        openChainModal,
        openConnectModal,
        mounted,
      }) => {
        const ready = mounted;
        const connected = ready && account && chain;

        return (
          <div
            {...(!ready && {
              "aria-hidden": true,
              style: {
                opacity: 0,
                pointerEvents: "none",
                userSelect: "none",
              },
            })}
          >
            {!connected ? (
              <button
                type="button"
                onClick={openConnectModal}
                className="brutal-btn-secondary brutal-btn font-display px-4 py-2"
              >
                Connect
              </button>
            ) : (
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={openChainModal}
                  className="brutal-btn font-sans text-sm bg-white px-3 py-2"
                >
                  {chain.name}
                </button>
                <button
                  type="button"
                  onClick={openAccountModal}
                  className="brutal-btn font-mono text-sm bg-pop-blue px-3 py-2"
                >
                  {account.displayName}
                </button>
              </div>
            )}
          </div>
        );
      }}
    </RainbowConnect.Custom>
  );
}
