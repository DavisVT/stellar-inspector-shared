/**
 * Shared type definitions for Stellar Inspector tools
 */

import { Network, OperationType } from './constants';

/**
 * Raw transaction from Horizon API
 */
export interface HorizonTransaction {
  id: string;
  hash: string;
  ledger: number;
  created_at: string;
  source_account: string;
  source_account_sequence: string;
  fee_charged: number;
  max_fee: number;
  operation_count: number;
  envelope_xdr: string;
  result_xdr: string;
  result_meta_xdr: string;
  memo_type: string;
  memo?: string;
  successful: boolean;
  signatures: string[];
  fee_bump?: boolean;
  inner_transaction?: {
    hash: string;
    signatures: string[];
    max_fee: string;
  };
}

/**
 * Raw operation from Horizon API
 */
export interface HorizonOperation {
  id: string;
  paging_token: string;
  transaction_hash: string;
  type: string;
  type_i: number;
  source_account?: string;
  created_at: string;
  transaction_successful: boolean;
  [key: string]: unknown;
}

/**
 * Raw account from Horizon API
 */
export interface HorizonAccount {
  id: string;
  account_id: string;
  sequence: string;
  subentry_count: number;
  inflation_destination?: string;
  last_modified_ledger: number;
  last_modified_time: string;
  thresholds: {
    low_threshold: number;
    med_threshold: number;
    high_threshold: number;
  };
  flags: {
    auth_required: boolean;
    auth_revocable: boolean;
    auth_immutable: boolean;
    auth_clawback_enabled: boolean;
  };
  balances: HorizonBalance[];
  signers: HorizonSigner[];
  data: Record<string, string>;
  num_sponsoring: number;
  num_sponsored: number;
  sponsor?: string;
  paging_token: string;
}

/**
 * Balance from Horizon API
 */
export interface HorizonBalance {
  balance: string;
  limit?: string;
  buying_liabilities?: string;
  selling_liabilities?: string;
  last_modified_ledger?: number;
  is_authorized?: boolean;
  is_authorized_to_maintain_liabilities?: boolean;
  is_clawback_enabled?: boolean;
  asset_type: string;
  asset_code?: string;
  asset_issuer?: string;
  liquidity_pool_id?: string;
}

/**
 * Signer from Horizon API
 */
export interface HorizonSigner {
  key: string;
  weight: number;
  type: string;
  sponsor?: string;
}

/**
 * Decoded transaction for display
 */
export interface DecodedTransaction {
  hash: string;
  sourceAccount: string;
  fee: string;
  feeCharged: number;
  maxFee: number;
  memo: string | null;
  memoType: string;
  status: 'success' | 'failed' | 'pending';
  createdAt: string;
  ledger: number | null;
  operationCount: number;
  envelopeXdr: string;
  resultXdr: string | null;
  successful: boolean | null;
  network: Network;
  xdrOnly?: boolean;
}

/**
 * Decoded operation for display
 */
export interface DecodedOperation {
  id: string;
  type: OperationType;
  displayName: string;
  description: string;
  details: Record<string, string | number | null>;
  sourceAccount?: string;
}

/**
 * Decoded account for display
 */
export interface DecodedAccount {
  accountId: string;
  sequence: string;
  balances: DecodedBalance[];
  signers: DecodedSigner[];
  thresholds: { low: number; medium: number; high: number };
  flags: {
    authRequired: boolean;
    authRevocable: boolean;
    authImmutable: boolean;
    authClawbackEnabled: boolean;
  };
  data: Record<string, string>;
  subentryCount: number;
  sponsor?: string;
  lastModifiedLedger: number;
  lastModifiedTime: string;
}

/**
 * Decoded balance for display
 */
export interface DecodedBalance {
  asset: string;
  assetType: string;
  assetCode?: string;
  assetIssuer?: string;
  balance: string;
  limit?: string;
  isAuthorized?: boolean;
  buyingLiabilities?: string;
  sellingLiabilities?: string;
}

/**
 * Decoded signer for display
 */
export interface DecodedSigner {
  key: string;
  weight: number;
  type: string;
}

/**
 * XDR decode result
 */
export interface XdrDecodeResult {
  type: 'transaction' | 'transaction_envelope' | 'operation' | 'unknown';
  source?: string;
  fee?: number;
  sequence?: string;
  operations?: DecodedOperation[];
  signatures?: string[];
  memo?: { type: string; value?: string };
  raw: unknown;
}

/**
 * Horizon API error
 */
export interface HorizonApiError {
  type: string;
  title: string;
  status: number;
  detail: string;
  extras?: Record<string, unknown>;
}
