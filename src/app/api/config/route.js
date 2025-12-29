import dbConnect from '@/lib/db';
import { FormConfig } from '@/lib/models';
import { NextResponse } from 'next/server';

export async function GET() {
    try {
        await dbConnect();
        let config = await FormConfig.findOne({ configId: 'default' });
        if (!config) {
            // Create a default initial config
            config = await FormConfig.create({
                configId: 'default',
                title: 'Customer Registration',
                fields: [
                    { id: 'firstName', label: 'First Name', type: 'text', required: true, placeholder: 'Enter first name' },
                    { id: 'lastName', label: 'Last Name', type: 'text', required: true, placeholder: 'Enter last name' },
                    { id: 'email', label: 'Email Address', type: 'email', required: true, placeholder: 'name@example.com' },
                    { id: 'dob', label: 'Date of Birth', type: 'date', required: false },
                ]
            });
        }
        return NextResponse.json({ success: true, data: config });
    } catch (error) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}

export async function POST(request) {
    try {
        await dbConnect();
        const body = await request.json();
        const { title, fields } = body;

        // Upsert the default config
        const config = await FormConfig.findOneAndUpdate(
            { configId: 'default' },
            { title, fields },
            { new: true, upsert: true, runValidators: true }
        );

        return NextResponse.json({ success: true, data: config });
    } catch (error) {
        return NextResponse.json({ success: false, error: error.message }, { status: 400 });
    }
}
