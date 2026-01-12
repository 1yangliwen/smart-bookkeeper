import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';

// GET all transactions
export async function GET() {
    try {
        const transactions = await prisma.transaction.findMany({
            orderBy: { createdAt: 'desc' }
        });
        return NextResponse.json(transactions);
    } catch (error) {
        console.error('Failed to fetch transactions:', error);
        return NextResponse.json({ error: 'Failed to fetch transactions' }, { status: 500 });
    }
}

// POST create new transaction(s)
export async function POST(request) {
    try {
        const body = await request.json();

        // Support both single and bulk create
        if (Array.isArray(body)) {
            let insertedCount = 0;
            let skippedCount = 0;

            for (const t of body) {
                // Check if transaction already exists
                const existing = await prisma.transaction.findFirst({
                    where: {
                        merchant: t.merchant,
                        amount: t.amount,
                        date: t.date,
                        tag: t.tag
                    }
                });

                if (existing) {
                    skippedCount++;
                    continue;
                }

                await prisma.transaction.create({
                    data: {
                        merchant: t.merchant,
                        rawMerchant: t.rawMerchant || t.merchant,
                        amount: t.amount,
                        date: t.date,
                        tag: t.tag,
                        tagColor: t.tagColor,
                        originalText: t.originalText
                    }
                });
                insertedCount++;
            }

            return NextResponse.json({ count: insertedCount, skipped: skippedCount });
        } else {
            // Check if transaction already exists
            const existing = await prisma.transaction.findFirst({
                where: {
                    merchant: body.merchant,
                    amount: body.amount,
                    date: body.date,
                    tag: body.tag
                }
            });

            if (existing) {
                return NextResponse.json(
                    { error: 'Duplicate transaction', skipped: true },
                    { status: 409 }
                );
            }

            const transaction = await prisma.transaction.create({
                data: {
                    merchant: body.merchant,
                    rawMerchant: body.rawMerchant || body.merchant,
                    amount: body.amount,
                    date: body.date,
                    tag: body.tag,
                    tagColor: body.tagColor,
                    originalText: body.originalText
                }
            });
            return NextResponse.json(transaction);
        }
    } catch (error) {
        console.error('Failed to create transaction:', error);
        return NextResponse.json({ error: 'Failed to create transaction' }, { status: 500 });
    }
}

// DELETE all transactions (for clear all)
export async function DELETE() {
    try {
        await prisma.transaction.deleteMany({});
        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Failed to delete transactions:', error);
        return NextResponse.json({ error: 'Failed to delete transactions' }, { status: 500 });
    }
}
