/**
 * Shared constants for Stellar Inspector tools
 */

/**
 * Horizon API endpoints for different networks
 */
export const HORIZON_URLS = {
  mainnet: 'https://horizon.stellar.org',
  testnet: 'https://horizon-testnet.stellar.org',
} as const;

export type Network = keyof typeof HORIZON_URLS;

/**
 * Get Horizon URL for a network
 */
export function getHorizonUrl(network: Network): string {
  return HORIZON_URLS[network];
}

/**
 * Check if a string is a valid transaction hash (64 hex chars)
 */
export function isTransactionHash(input: string): boolean {
  return /^[a-f0-9]{64}$/i.test(input);
}

/**
 * Check if a string looks like XDR (base64, typically longer than 64 chars)
 */
export function isXdrString(input: string): boolean {
  return input.length > 64 && /^[A-Za-z0-9+/=]+$/.test(input);
}

/**
 * Check if a string is a valid Stellar public key (starts with G, 56 chars)
 */
export function isPublicKey(input: string): boolean {
  return /^G[A-Z2-7]{55}$/.test(input);
}

/**
 * Check if a string is a valid Stellar secret key (starts with S, 56 chars)
 */
export function isSecretKey(input: string): boolean {
  return /^S[A-Z2-7]{55}$/.test(input);
}

/**
 * Asset types in Stellar
 */
export type AssetType = 'native' | 'credit_alphanum4' | 'credit_alphanum12' | 'liquidity_pool_shares';

/**
 * Operation types in Stellar
 */
export type OperationType =
  | 'payment'
  | 'create_account'
  | 'change_trust'
  | 'allow_trust'
  | 'account_merge'
  | 'manage_buy_offer'
  | 'manage_sell_offer'
  | 'create_passive_sell_offer'
  | 'manage_data'
  | 'set_options'
  | 'invoke_host_function'
  | 'extend_footprint_ttl'
  | 'restore_footprint'
  | 'liquidity_pool_deposit'
  | 'liquidity_pool_withdraw'
  | 'clawback'
  | 'clawback_claimable_balance'
  | 'create_claimable_balance'
  | 'begin_sponsoring_future_reserves'
  | 'end_sponsoring_future_reserves'
  | 'revoke_sponsorship'
  | 'bump_sequence'
  | 'inflation';
