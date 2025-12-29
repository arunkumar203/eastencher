import dbConnect from '@/lib/db';
import { Customer } from '@/lib/models';
import { NextResponse } from 'next/server';

export async function POST(request) {
    try {
        await dbConnect();
        const body = await request.json();
        const customer = await Customer.create({ data: body });
        return NextResponse.json({ success: true, data: customer }, { status: 201 });
    } catch (error) {
        return NextResponse.json({ success: false, error: error.message }, { status: 400 });
    }
}
