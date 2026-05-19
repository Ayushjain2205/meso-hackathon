import { keccak256, toBytes } from "viem";

export function hashQuestion(question: string): `0x${string}` {
  return keccak256(toBytes(question.trim()));
}
