/**
 * Shared decoding utilities for Stellar transactions and operations
 */

import { HorizonTransaction, HorizonOperation, DecodedTransaction, DecodedOperation, DecodedAccount, HorizonAccount, HorizonBalance } from './types';
import { Network } from './constants';

/**
 * Format an asset for display
 */
export function formatAsset(type: string, code?: string, issuer?: string): string {
  if (type === 'native' || type === 'liquidity_pool_shares') {
    return 'XLM';
  }
  if (!code) return type;
  if (!issuer) return code;
  return `${code} (${truncateAddress(issuer)})`;
}

/**
 * Truncate an address for display
 */
export function truncateAddress(address: string, start = 6, end = 4): string {
  if (address.length <= start + end) return address;
  return `${address.slice(0, start)}…${address.slice(-end)}`;
}

/**
 * Format stroops to XLM
 */
export function stroopsToXlm(stroops: number | string): string {
  const num = typeof stroops === 'string' ? parseInt(stroops, 10) : stroops;
  return (num / 10_000_000).toFixed(7);
}

/**
 * Format a date for display
 */
export function formatDate(dateStr: string, locale = 'en-US'): string {
  return new Date(dateStr).toLocaleString(locale, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    timeZoneName: 'short',
  });
}

/**
 * Format date for ISO/UTC display
 */
export function formatUTCDate(dateStr: string): string {
  return new Date(dateStr).toUTCString();
}

/**
 * Decode a transaction from Horizon API
 */
export function decodeTransaction(tx: HorizonTransaction, network: Network): DecodedTransaction {
  return {
    hash: tx.hash,
    sourceAccount: tx.source_account,
    fee: stroopsToXlm(tx.fee_charged) + ' XLM',
    feeCharged: tx.fee_charged,
    maxFee: tx.max_fee,
    memo: tx.memo_type !== 'none' && tx.memo ? tx.memo : null,
    memoType: tx.memo_type,
    status: tx.successful ? 'success' : 'failed',
    createdAt: formatDate(tx.created_at),
    ledger: tx.ledger,
    operationCount: tx.operation_count,
    envelopeXdr: tx.envelope_xdr,
    resultXdr: tx.result_xdr,
    successful: tx.successful,
    network,
  };
}

/**
 * Decode an operation from Horizon API
 */
export function decodeOperation(op: HorizonOperation): DecodedOperation {
  const type = op.type as string;

  switch (type) {
    case 'payment':
      return decodePayment(op);
    case 'create_account':
      return decodeCreateAccount(op);
    case 'change_trust':
      return decodeChangeTrust(op);
    case 'allow_trust':
      return decodeAllowTrust(op);
    case 'account_merge':
      return decodeAccountMerge(op);
    case 'manage_buy_offer':
      return decodeManageBuyOffer(op);
    case 'manage_sell_offer':
      return decodeManageSellOffer(op);
    case 'create_passive_sell_offer':
      return decodeCreatePassiveSellOffer(op);
    case 'manage_data':
      return decodeManageData(op);
    case 'set_options':
      return decodeSetOptions(op);
    case 'invoke_host_function':
      return decodeInvokeHostFunction(op);
    case 'extend_footprint_ttl':
      return decodeExtendFootprintTtl(op);
    case 'restore_footprint':
      return decodeRestoreFootprint(op);
    case 'liquidity_pool_deposit':
      return decodeLiquidityPoolDeposit(op);
    case 'liquidity_pool_withdraw':
      return decodeLiquidityPoolWithdraw(op);
    case 'clawback':
      return decodeClawback(op);
    case 'clawback_claimable_balance':
      return decodeClawbackClaimableBalance(op);
    case 'create_claimable_balance':
      return decodeCreateClaimableBalance(op);
    case 'begin_sponsoring_future_reserves':
      return decodeBeginSponsoring(op);
    case 'end_sponsoring_future_reserves':
      return decodeEndSponsoring(op);
    case 'revoke_sponsorship':
      return decodeRevokeSponsorship(op);
    case 'bump_sequence':
      return decodeBumpSequence(op);
    case 'inflation':
      return decodeInflation(op);
    default:
      return {
        id: String(op.id),
        type: type as any,
        displayName: formatOpType(type),
        description: 'Unknown operation type',
        details: {},
        sourceAccount: op.source_account,
      };
  }
}

/**
 * Format operation type for display
 */
function formatOpType(type: string): string {
  return type
    .split('_')
    .map(w => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

/**
 * Decode payment operation
 */
function decodePayment(op: HorizonOperation): DecodedOperation {
  const amount = String(op.amount || 'N/A');
  const asset = formatAsset(
    String(op.asset_type || 'native'),
    op.asset_code as string | undefined,
    op.asset_issuer as string | undefined
  );
  const from = String(op.from || op.source_account || 'Unknown');
  const to = String(op.to || 'Unknown');

  return {
    id: String(op.id),
    type: 'payment',
    displayName: 'Payment',
    description: `Send ${amount} ${asset}`,
    details: {
      'From': from,
      'To': to,
      'Asset': asset,
      'Amount': amount,
    },
    sourceAccount: op.source_account,
  };
}

/**
 * Decode create_account operation
 */
function decodeCreateAccount(op: HorizonOperation): DecodedOperation {
  const account = String(op.account || 'Unknown');
  const startingBalance = String(op.starting_balance || '0');

  return {
    id: String(op.id),
    type: 'create_account',
    displayName: 'Create Account',
    description: `Create new account with ${startingBalance} XLM`,
    details: {
      'Account': account,
      'Starting Balance': `${startingBalance} XLM`,
      'Funder': op.source_account || 'Unknown',
    },
    sourceAccount: op.source_account,
  };
}

/**
 * Decode change_trust operation
 */
function decodeChangeTrust(op: HorizonOperation): DecodedOperation {
  const asset = formatAsset(
    String(op.asset_type || 'native'),
    op.asset_code as string | undefined,
    op.asset_issuer as string | undefined
  );
  const limit = String(op.limit || 'No limit');
  const trustor = String(op.trustor || op.source_account || 'Unknown');

  return {
    id: String(op.id),
    type: 'change_trust',
    displayName: 'Change Trust',
    description: limit === '0' ? `Remove trust line for ${asset}` : `Add/modify trust line for ${asset}`,
    details: {
      'Asset': asset,
      'Limit': limit,
      'Trustor': trustor,
    },
    sourceAccount: op.source_account,
  };
}

/**
 * Decode allow_trust operation
 */
function decodeAllowTrust(op: HorizonOperation): DecodedOperation {
  const trustor = String(op.trustor || 'Unknown');
  const assetCode = String(op.asset_code || 'Unknown');
  const authorize = op.authorize ? 'Yes' : 'No';

  return {
    id: String(op.id),
    type: 'allow_trust',
    displayName: 'Allow Trust',
    description: `${authorize === 'Yes' ? 'Authorize' : 'Deauthorize'} trust line for ${assetCode}`,
    details: {
      'Trustor': trustor,
      'Asset Code': assetCode,
      'Authorized': authorize,
    },
    sourceAccount: op.source_account,
  };
}

/**
 * Decode account_merge operation
 */
function decodeAccountMerge(op: HorizonOperation): DecodedOperation {
  const account = op.source_account || 'Unknown';
  const into = String(op.into || op.destination || 'Unknown');

  return {
    id: String(op.id),
    type: 'account_merge',
    displayName: 'Account Merge',
    description: `Merge account into ${truncateAddress(into)}`,
    details: {
      'Account': account,
      'Destination': into,
    },
    sourceAccount: op.source_account,
  };
}

/**
 * Decode manage_buy_offer operation
 */
function decodeManageBuyOffer(op: HorizonOperation): DecodedOperation {
  const selling = formatAsset(
    String(op.selling_asset_type || 'native'),
    op.selling_asset_code as string | undefined,
    op.selling_asset_issuer as string | undefined
  );
  const buying = formatAsset(
    String(op.buying_asset_type || 'native'),
    op.buying_asset_code as string | undefined,
    op.buying_asset_issuer as string | undefined
  );
  const amount = String(op.amount || '0');
  const price = String(op.price || '0');
  const offerId = String(op.offer_id || 'New offer');

  return {
    id: String(op.id),
    type: 'manage_buy_offer',
    displayName: 'Manage Buy Offer',
    description: `${offerId === '0' || offerId === 'New offer' ? 'Create' : 'Update'} buy offer: ${amount} ${selling} → ${buying}`,
    details: {
      'Selling': selling,
      'Buying': buying,
      'Amount': amount,
      'Price': price,
      'Offer ID': offerId,
    },
    sourceAccount: op.source_account,
  };
}

/**
 * Decode manage_sell_offer operation
 */
function decodeManageSellOffer(op: HorizonOperation): DecodedOperation {
  const selling = formatAsset(
    String(op.selling_asset_type || 'native'),
    op.selling_asset_code as string | undefined,
    op.selling_asset_issuer as string | undefined
  );
  const buying = formatAsset(
    String(op.buying_asset_type || 'native'),
    op.buying_asset_code as string | undefined,
    op.buying_asset_issuer as string | undefined
  );
  const amount = String(op.amount || '0');
  const price = String(op.price || '0');
  const offerId = String(op.offer_id || 'New offer');

  return {
    id: String(op.id),
    type: 'manage_sell_offer',
    displayName: 'Manage Sell Offer',
    description: `${offerId === '0' || offerId === 'New offer' ? 'Create' : 'Update'} sell offer: ${amount} ${selling} @ ${price}`,
    details: {
      'Selling': selling,
      'Buying': buying,
      'Amount': amount,
      'Price': price,
      'Offer ID': offerId,
    },
    sourceAccount: op.source_account,
  };
}

/**
 * Decode create_passive_sell_offer operation
 */
function decodeCreatePassiveSellOffer(op: HorizonOperation): DecodedOperation {
  const selling = formatAsset(
    String(op.selling_asset_type || 'native'),
    op.selling_asset_code as string | undefined,
    op.selling_asset_issuer as string | undefined
  );
  const buying = formatAsset(
    String(op.buying_asset_type || 'native'),
    op.buying_asset_code as string | undefined,
    op.buying_asset_issuer as string | undefined
  );
  const amount = String(op.amount || '0');
  const price = String(op.price || '0');

  return {
    id: String(op.id),
    type: 'create_passive_sell_offer',
    displayName: 'Create Passive Sell Offer',
    description: `Create passive offer: ${amount} ${selling} @ ${price}`,
    details: {
      'Selling': selling,
      'Buying': buying,
      'Amount': amount,
      'Price': price,
    },
    sourceAccount: op.source_account,
  };
}

/**
 * Decode manage_data operation
 */
function decodeManageData(op: HorizonOperation): DecodedOperation {
  const name = String(op.name || 'Unknown');
  const value = op.value ? String(op.value) : '(deleted)';

  return {
    id: String(op.id),
    type: 'manage_data',
    displayName: 'Manage Data',
    description: `${op.value ? 'Set' : 'Delete'} data entry "${name}"`,
    details: {
      'Name': name,
      'Value': value,
    },
    sourceAccount: op.source_account,
  };
}

/**
 * Decode set_options operation
 */
function decodeSetOptions(op: HorizonOperation): DecodedOperation {
  const details: Record<string, string | number | null> = {};

  if (op.inflation_destination) details['Inflation Destination'] = String(op.inflation_destination);
  if (op.signer) {
    details['Signer Key'] = String((op.signer as any).key || 'Unknown');
    details['Signer Weight'] = String((op.signer as any).weight || 0);
  }
  if (op.master_weight !== undefined) details['Master Weight'] = String(op.master_weight);
  if (op.low_threshold !== undefined) details['Low Threshold'] = String(op.low_threshold);
  if (op.med_threshold !== undefined) details['Medium Threshold'] = String(op.med_threshold);
  if (op.high_threshold !== undefined) details['High Threshold'] = String(op.high_threshold);
  if (op.home_domain) details['Home Domain'] = String(op.home_domain);

  if (op.set_flags || op.clear_flags) {
    const setFlags = parseFlags(op.set_flags as number);
    const clearFlags = parseFlags(op.clear_flags as number);
    if (setFlags.length) details['Set Flags'] = setFlags.join(', ');
    if (clearFlags.length) details['Clear Flags'] = clearFlags.join(', ');
  }

  return {
    id: String(op.id),
    type: 'set_options',
    displayName: 'Set Options',
    description: 'Update account settings',
    details,
    sourceAccount: op.source_account,
  };
}

/**
 * Parse account flags
 */
function parseFlags(flags: number | undefined): string[] {
  const result: string[] = [];
  if (!flags) return result;
  if (flags & 1) result.push('Auth Required');
  if (flags & 2) result.push('Auth Revocable');
  if (flags & 4) result.push('Auth Immutable');
  if (flags & 8) result.push('Auth Clawback');
  return result;
}

/**
 * Decode invoke_host_function operation (Soroban)
 */
function decodeInvokeHostFunction(op: HorizonOperation): DecodedOperation {
  const fnName = (op.function as string)?.replace('HostFunctionTypeHostFunctionType', '') || 'Contract Call';
  const paramCount = op.parameters ? (op.parameters as any[]).length : 0;

  return {
    id: String(op.id),
    type: 'invoke_host_function',
    displayName: 'Invoke Host Function',
    description: `Invoke Soroban function: ${fnName}`,
    details: {
      'Function': fnName,
      'Parameters': `${paramCount} parameter${paramCount !== 1 ? 's' : ''}`,
    },
    sourceAccount: op.source_account,
  };
}

/**
 * Decode extend_footprint_ttl operation
 */
function decodeExtendFootprintTtl(op: HorizonOperation): DecodedOperation {
  return {
    id: String(op.id),
    type: 'extend_footprint_ttl',
    displayName: 'Extend Footprint TTL',
    description: 'Extend Soroban footprint time-to-live',
    details: {
      'Extend To': op.extend_to ? String(op.extend_to) : 'N/A',
    },
    sourceAccount: op.source_account,
  };
}

/**
 * Decode restore_footprint operation
 */
function decodeRestoreFootprint(op: HorizonOperation): DecodedOperation {
  return {
    id: String(op.id),
    type: 'restore_footprint',
    displayName: 'Restore Footprint',
    description: 'Restore archived Soroban footprint',
    details: {},
    sourceAccount: op.source_account,
  };
}

/**
 * Decode liquidity_pool_deposit operation
 */
function decodeLiquidityPoolDeposit(op: HorizonOperation): DecodedOperation {
  const poolId = String(op.liquidity_pool_id || 'Unknown');
  const maxAmountA = String(op.max_amount_a || '0');
  const maxAmountB = String(op.max_amount_b || '0');
  const minPrice = String(op.min_price || '0');
  const maxPrice = String(op.max_price || '0');

  return {
    id: String(op.id),
    type: 'liquidity_pool_deposit',
    displayName: 'Liquidity Pool Deposit',
    description: `Deposit to pool ${truncateAddress(poolId, 8, 4)}`,
    details: {
      'Pool ID': poolId,
      'Max Amount A': maxAmountA,
      'Max Amount B': maxAmountB,
      'Min Price': minPrice,
      'Max Price': maxPrice,
    },
    sourceAccount: op.source_account,
  };
}

/**
 * Decode liquidity_pool_withdraw operation
 */
function decodeLiquidityPoolWithdraw(op: HorizonOperation): DecodedOperation {
  const poolId = String(op.liquidity_pool_id || 'Unknown');
  const amount = String(op.amount || '0');
  const minAmountA = String(op.min_amount_a || '0');
  const minAmountB = String(op.min_amount_b || '0');

  return {
    id: String(op.id),
    type: 'liquidity_pool_withdraw',
    displayName: 'Liquidity Pool Withdraw',
    description: `Withdraw from pool ${truncateAddress(poolId, 8, 4)}`,
    details: {
      'Pool ID': poolId,
      'Amount': amount,
      'Min Amount A': minAmountA,
      'Min Amount B': minAmountB,
    },
    sourceAccount: op.source_account,
  };
}

/**
 * Decode clawback operation
 */
function decodeClawback(op: HorizonOperation): DecodedOperation {
  const asset = formatAsset(
    String(op.asset_type || 'native'),
    op.asset_code as string | undefined,
    op.asset_issuer as string | undefined
  );
  const from = String(op.from || 'Unknown');
  const amount = String(op.amount || '0');

  return {
    id: String(op.id),
    type: 'clawback',
    displayName: 'Clawback',
    description: `Claw back ${amount} ${asset} from ${truncateAddress(from)}`,
    details: {
      'Asset': asset,
      'From': from,
      'Amount': amount,
    },
    sourceAccount: op.source_account,
  };
}

/**
 * Decode clawback_claimable_balance operation
 */
function decodeClawbackClaimableBalance(op: HorizonOperation): DecodedOperation {
  const balanceId = String(op.balance_id || 'Unknown');

  return {
    id: String(op.id),
    type: 'clawback_claimable_balance',
    displayName: 'Clawback Claimable Balance',
    description: `Claw back claimable balance ${truncateAddress(balanceId, 8, 4)}`,
    details: {
      'Balance ID': balanceId,
    },
    sourceAccount: op.source_account,
  };
}

/**
 * Decode create_claimable_balance operation
 */
function decodeCreateClaimableBalance(op: HorizonOperation): DecodedOperation {
  const asset = formatAsset(
    String(op.asset_type || 'native'),
    op.asset_code as string | undefined,
    op.asset_issuer as string | undefined
  );
  const amount = String(op.amount || '0');
  const claimants = op.claimants as any[] || [];

  return {
    id: String(op.id),
    type: 'create_claimable_balance',
    displayName: 'Create Claimable Balance',
    description: `Create claimable balance of ${amount} ${asset}`,
    details: {
      'Asset': asset,
      'Amount': amount,
      'Claimants': claimants.length,
    },
    sourceAccount: op.source_account,
  };
}

/**
 * Decode begin_sponsoring_future_reserves operation
 */
function decodeBeginSponsoring(op: HorizonOperation): DecodedOperation {
  const sponsoredId = String(op.sponsored_id || 'Unknown');

  return {
    id: String(op.id),
    type: 'begin_sponsoring_future_reserves',
    displayName: 'Begin Sponsoring',
    description: `Begin sponsoring reserves for ${truncateAddress(sponsoredId)}`,
    details: {
      'Sponsored ID': sponsoredId,
    },
    sourceAccount: op.source_account,
  };
}

/**
 * Decode end_sponsoring_future_reserves operation
 */
function decodeEndSponsoring(op: HorizonOperation): DecodedOperation {
  return {
    id: String(op.id),
    type: 'end_sponsoring_future_reserves',
    displayName: 'End Sponsoring',
    description: 'End sponsoring future reserves',
    details: {},
    sourceAccount: op.source_account,
  };
}

/**
 * Decode revoke_sponsorship operation
 */
function decodeRevokeSponsorship(op: HorizonOperation): DecodedOperation {
  return {
    id: String(op.id),
    type: 'revoke_sponsorship',
    displayName: 'Revoke Sponsorship',
    description: 'Revoke sponsorship of an account entry',
    details: {},
    sourceAccount: op.source_account,
  };
}

/**
 * Decode bump_sequence operation
 */
function decodeBumpSequence(op: HorizonOperation): DecodedOperation {
  const bumpTo = String(op.bump_to || 'Unknown');

  return {
    id: String(op.id),
    type: 'bump_sequence',
    displayName: 'Bump Sequence',
    description: `Bump sequence to ${bumpTo}`,
    details: {
      'Bump To': bumpTo,
    },
    sourceAccount: op.source_account,
  };
}

/**
 * Decode inflation operation
 */
function decodeInflation(op: HorizonOperation): DecodedOperation {
  return {
    id: String(op.id),
    type: 'inflation',
    displayName: 'Inflation',
    description: 'Run inflation',
    details: {},
    sourceAccount: op.source_account,
  };
}

/**
 * Decode an account from Horizon API
 */
export function decodeAccount(account: HorizonAccount): DecodedAccount {
  return {
    accountId: account.account_id,
    sequence: account.sequence,
    balances: account.balances.map(decodeBalance),
    signers: account.signers.map(s => ({
      key: s.key,
      weight: s.weight,
      type: s.type,
    })),
    thresholds: {
      low: account.thresholds.low_threshold,
      medium: account.thresholds.med_threshold,
      high: account.thresholds.high_threshold,
    },
    flags: {
      authRequired: account.flags.auth_required,
      authRevocable: account.flags.auth_revocable,
      authImmutable: account.flags.auth_immutable,
      authClawbackEnabled: account.flags.auth_clawback_enabled,
    },
    data: account.data,
    subentryCount: account.subentry_count,
    sponsor: account.sponsor,
    lastModifiedLedger: account.last_modified_ledger,
    lastModifiedTime: account.last_modified_time,
  };
}

/**
 * Decode a balance from Horizon API
 */
function decodeBalance(balance: HorizonBalance): DecodedBalance {
  return {
    asset: formatAsset(balance.asset_type, balance.asset_code, balance.asset_issuer),
    assetType: balance.asset_type,
    assetCode: balance.asset_code,
    assetIssuer: balance.asset_issuer,
    balance: balance.balance,
    limit: balance.limit,
    isAuthorized: balance.is_authorized,
    buyingLiabilities: balance.buying_liabilities,
    sellingLiabilities: balance.selling_liabilities,
  };
}
