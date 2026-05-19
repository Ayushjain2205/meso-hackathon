export const CHAIN_ID = Number(process.env.NEXT_PUBLIC_CHAIN_ID ?? 31611);

export const MUSD_ADDRESS = (process.env.NEXT_PUBLIC_MUSD ??
  "0x118917a40FAF1CD7a13dB0Ef56C86De7973Ac503") as `0x${string}`;

export const MEZO_ADDRESS = (process.env.NEXT_PUBLIC_MEZO ??
  "0x7B7c000000000000000000000000000000000001") as `0x${string}`;

export const ESCROW_ADDRESS = (process.env.NEXT_PUBLIC_ESCROW ??
  "0x0000000000000000000000000000000000000000") as `0x${string}`;

export const MEZO_PERK_THRESHOLD = 100n * 10n ** 18n;

export function isEscrowConfigured(): boolean {
  return (
    ESCROW_ADDRESS !== "0x0000000000000000000000000000000000000000" &&
    ESCROW_ADDRESS.length === 42
  );
}
