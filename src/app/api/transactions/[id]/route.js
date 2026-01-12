import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';

// GET single transaction
export async function GET(request, { params }) {
    try {
        const { id } = await params;
        const transaction = await prisma.transaction.findUnique({
            where: { id }
        });

        if (!transaction) {
            return NextResponse.json({ error: 'Transaction not found' }, { status: 404 });
        }

        return NextResponse.json(transaction);
    } catch (error) {
        console.error('Failed to fetch transaction:', error);
        return NextResponse.json({ error: 'Failed to fetch transaction' }, { status: 500 });
    }
}

// PUT update transaction
export async function PUT(request, { params }) {
    try {
        const { id } = await params;
        const body = await request.json();

        const transaction = await prisma.transaction.update({
            where: { id },
            data: {
                merchant: body.merchant,
                amount: body.amount,
                date: body.date,
                tag: body.tag,
                tagColor: body.tagColor
            }
        });

        return NextResponse.json(transaction);
    } catch (error) {
        console.error('Failed to update transaction:', error);
        return NextResponse.json({ error: 'Failed to update transaction' }, { status: 500 });
    }
}

// DELETE single transaction
export async function DELETE(request, { params }) {
    try {
        const { id } = await params;
        await prisma.transaction.delete({
            where: { id }
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Failed to delete transaction:', error);
        return NextResponse.json({ error: 'Failed to delete transaction' }, { status: 500 });
    }
}
