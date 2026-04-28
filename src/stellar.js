import {
  Contract,
  TransactionBuilder,
  Networks,
  Address,
  scValToNative,
  BASE_FEE,
  rpc,
} from '@stellar/stellar-sdk';
import {
  isConnected,
  requestAccess,
  getAddress,
  signTransaction,
} from '@stellar/freighter-api';

import { PHASES } from './constants.js';

export const CONTRACT_ID = 'CCRBOPEQVSGGY7TMUTG2YNWQEVLAPI4HNJDXI3MX756IODMNQFP5ILHP';
export const NETWORK_PASSPHRASE = Networks.PUBLIC;
export const SOROBAN_RPC_URL = 'https://mainnet.sorobanrpc.com';

const server = new rpc.Server(SOROBAN_RPC_URL);

// ---------- wallet ----------

export async function isFreighterInstalled() {
  try {
    const r = await isConnected();
    return !r.error;
  } catch {
    return false;
  }
}

export async function getPublicKey() {
  let res = await getAddress();
  if (res.error || !res.address) {
    res = await requestAccess();
    if (res.error || !res.address) {
      throw new Error(res.error?.message || 'Could not get wallet address from Freighter.');
    }
  }
  return res.address;
}

// ---------- helpers ----------

const sleep = (ms) => new Promise(r => setTimeout(r, ms));

function addressScVal(publicKey) {
  return Address.fromString(publicKey).toScVal();
}

function normalizePhase(value) {
  // scValToNative on a unit-variant enum returns an array like ['Seed']
  const raw = Array.isArray(value) ? value[0] : value;
  const lower = String(raw || '').toLowerCase();
  return PHASES.includes(lower) ? lower : 'seed';
}

function normalizeFlower(native) {
  if (native == null) return null;
  const plantedAt = Number(native.planted_at ?? 0);
  const lastWatered = Number(native.last_watered ?? 0);
  return {
    phase: normalizePhase(native.phase),
    waters: Number(native.waters ?? 0),
    plantedAt,
    lastWatered,
    planted: plantedAt ? new Date(plantedAt * 1000).toISOString() : '',
    type: 'Cosmic Bloom',
  };
}

async function simulateRead(methodName, ...args) {
  // Use a well-known account as source for simulation.
  // Simulation never submits, but the source must exist on-chain.
  const source = await server.getAccount(deriveSimSource(args));
  const contract = new Contract(CONTRACT_ID);

  const tx = new TransactionBuilder(source, {
    fee: BASE_FEE,
    networkPassphrase: NETWORK_PASSPHRASE,
  })
    .addOperation(contract.call(methodName, ...args))
    .setTimeout(30)
    .build();

  const sim = await server.simulateTransaction(tx);
  if (rpc.Api.isSimulationError(sim)) {
    throw new Error(sim.error || `Simulation failed for ${methodName}`);
  }

  const retval = sim.result?.retval;
  return retval ? scValToNative(retval) : null;
}

function deriveSimSource(args) {
  // If the first arg is an Address ScVal (user invocation), use that account as the sim source.
  for (const a of args) {
    try {
      const addr = Address.fromScVal(a);
      return addr.toString();
    } catch { /* not an address */ }
  }
  // Fallback: any funded testnet account would do. We use the contract itself as a last resort
  // by throwing — callers should pass an address.
  throw new Error('Simulation source not derivable.');
}

async function invokeWrite(publicKey, methodName, ...args) {
  const account = await server.getAccount(publicKey);
  const contract = new Contract(CONTRACT_ID);

  const tx = new TransactionBuilder(account, {
    fee: BASE_FEE,
    networkPassphrase: NETWORK_PASSPHRASE,
  })
    .addOperation(contract.call(methodName, ...args))
    .setTimeout(60)
    .build();

  const prepared = await server.prepareTransaction(tx);

  const signed = await signTransaction(prepared.toXDR(), {
    networkPassphrase: NETWORK_PASSPHRASE,
    address: publicKey,
  });
  if (signed.error) throw new Error(signed.error.message || 'User rejected signing');

  const signedTx = TransactionBuilder.fromXDR(signed.signedTxXdr, NETWORK_PASSPHRASE);
  const send = await server.sendTransaction(signedTx);

  if (send.status === 'ERROR') {
    throw new Error(`Send failed: ${send.errorResult?.result?.switch?.().name || 'unknown'}`);
  }

  // Poll for completion
  const hash = send.hash;
  let result = await server.getTransaction(hash);
  const deadline = Date.now() + 30_000;
  while (result.status === 'NOT_FOUND' && Date.now() < deadline) {
    await sleep(1200);
    result = await server.getTransaction(hash);
  }

  if (result.status !== 'SUCCESS') {
    throw new Error(`Transaction ${result.status}: ${result.resultXdr?.toXDR?.('base64') || hash}`);
  }

  return result.returnValue ? scValToNative(result.returnValue) : null;
}

// ---------- contract methods ----------

export async function getFlowerState(publicKey) {
  const native = await simulateRead('get_flower', addressScVal(publicKey));
  return native ? normalizeFlower(native) : null;
}

export async function plantFlower(publicKey) {
  const native = await invokeWrite(publicKey, 'plant', addressScVal(publicKey));
  return normalizeFlower(native);
}

export async function waterFlower(publicKey) {
  const native = await invokeWrite(publicKey, 'water', addressScVal(publicKey));
  const flower = normalizeFlower(native);
  return {
    newPhase: flower?.phase,
    newWaters: flower?.waters,
    flower,
  };
}

export async function resetFlower(publicKey) {
  await invokeWrite(publicKey, 'reset', addressScVal(publicKey));
}

export function getExplorerUrl(publicKey) {
  return `https://stellar.expert/explorer/public/account/${publicKey}`;
}

export function getContractExplorerUrl() {
  return `https://stellar.expert/explorer/public/contract/${CONTRACT_ID}`;
}
