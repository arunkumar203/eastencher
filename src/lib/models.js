import mongoose from 'mongoose';

const FieldSchema = new mongoose.Schema({
    id: { type: String, required: true }, // unique identifier for the field in the form
    label: { type: String, required: true },
    type: {
        type: String,
        required: true,
        enum: ['text', 'email', 'password', 'number', 'date', 'checkbox', 'select', 'textarea'],
        default: 'text'
    },
    required: { type: Boolean, default: false },
    placeholder: String,
    helpText: String,
    defaultValue: String,
    options: [String], // for select
    validationPattern: String, // regex string
    minLength: Number,
    maxLength: Number,
    min: Number, // for number type values
    max: Number, // for number type values
});

const FormConfigSchema = new mongoose.Schema({
    configId: { type: String, required: true, unique: true, default: 'default' },
    title: { type: String, default: 'Customer Registration' },
    fields: [FieldSchema],
}, { timestamps: true });

// Customer Data Schema
// We'll use a dynamic schema or Mixed type because the fields depend on the config
const CustomerSchema = new mongoose.Schema({
    data: { type: mongoose.Schema.Types.Mixed, default: {} },
}, { timestamps: true });

export const FormConfig = mongoose.models.FormConfig || mongoose.model('FormConfig', FormConfigSchema);
export const Customer = mongoose.models.Customer || mongoose.model('Customer', CustomerSchema);
