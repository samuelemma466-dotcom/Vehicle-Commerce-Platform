import { prisma } from "@/lib/prisma";
import { LedgerEntryType, Prisma } from "@prisma/client";
import { AppError } from "@/lib/errors";

export interface LedgerPostingItem {
  debitAccountCode: string;
  creditAccountCode: string;
  amount: number;
  entryType: LedgerEntryType;
  description: string;
  transactionId?: string;
  paymentAttemptId?: string;
}

/**
 * Ensures system financial accounts exist in DB.
 */
export async function ensureDefaultFinancialAccounts(tx: Prisma.TransactionClient) {
  const defaultAccounts = [
    { code: "1010_CASH_ESCROW", name: "Platform Cash Escrow Account", accountType: "ASSET" as const },
    { code: "1020_BANK_CLEARING", name: "Bank Settlement Clearing Account", accountType: "ASSET" as const },
    { code: "2010_SELLER_PAYABLE", name: "Seller Escrow Payable Liability", accountType: "LIABILITY" as const },
    { code: "4010_PLATFORM_COMMISSION", name: "Platform Transaction Commission Revenue", accountType: "REVENUE" as const },
    { code: "4020_INSPECTION_FEE_REV", name: "Vehicle Inspection Fee Revenue", accountType: "REVENUE" as const },
    { code: "4030_DELIVERY_FEE_REV", name: "Logistics & Delivery Fee Revenue", accountType: "REVENUE" as const },
  ];

  const accountsMap = new Map<string, string>(); // code -> id

  for (const acc of defaultAccounts) {
    const existing = await tx.financialAccount.findUnique({
      where: { code: acc.code },
      select: { id: true, code: true },
    });

    if (existing) {
      accountsMap.set(existing.code, existing.id);
    } else {
      const created = await tx.financialAccount.create({
        data: {
          code: acc.code,
          name: acc.name,
          accountType: acc.accountType,
          balance: 0,
        },
        select: { id: true, code: true },
      });
      accountsMap.set(created.code, created.id);
    }
  }

  return accountsMap;
}

/**
 * Centralized double-entry posting function.
 * Enforces append-only rules, balance equality, and updates account balances atomically.
 */
export async function postLedgerEntries(items: LedgerPostingItem[]) {
  if (items.length === 0) {
    throw new AppError("Cannot post empty ledger items array", "INVALID_LEDGER_POSTING", 400);
  }

  return await prisma.$transaction(async (tx) => {
    const accountsMap = await ensureDefaultFinancialAccounts(tx);

    const createdEntries = [];

    for (const item of items) {
      if (item.amount <= 0) {
        throw new AppError("Ledger posting amount must be strictly greater than 0", "INVALID_AMOUNT", 400);
      }

      const debitAccountId = accountsMap.get(item.debitAccountCode);
      const creditAccountId = accountsMap.get(item.creditAccountCode);

      if (!debitAccountId || !creditAccountId) {
        throw new AppError(
          `Financial account code not found. Debit: ${item.debitAccountCode}, Credit: ${item.creditAccountCode}`,
          "ACCOUNT_NOT_FOUND",
          400
        );
      }

      // Append immutable LedgerEntry
      const entry = await tx.ledgerEntry.create({
        data: {
          transactionId: item.transactionId || null,
          paymentAttemptId: item.paymentAttemptId || null,
          debitAccountId,
          creditAccountId,
          amount: new Prisma.Decimal(item.amount),
          entryType: item.entryType,
          description: item.description,
        },
      });

      // Increment Debit Account balance
      await tx.financialAccount.update({
        where: { id: debitAccountId },
        data: {
          balance: { increment: item.amount },
        },
      });

      // Increment Credit Account balance
      await tx.financialAccount.update({
        where: { id: creditAccountId },
        data: {
          balance: { increment: item.amount },
        },
      });

      createdEntries.push(entry);
    }

    return createdEntries;
  });
}
