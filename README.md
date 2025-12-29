# Customer Registration App

A configurable customer registration system built with Next.js and MongoDB.

## Features

- **Dynamic Form**: The registration form is driven by a configuration stored in the database.
- **Admin Interface**: Edit the form structure, fields, validation, and labels via the Admin UI.
- **Data Persistence**: Customer data is saved to MongoDB.
- **Configurable Validation**: Support for required fields, regex patterns, and length constraints.
- **Premium Design**: Modern, responsive UI with vanilla CSS.

## Getting Started

1.  **Prerequisites**: Ensure you have Node.js installed and a MongoDB instance running (locally or cloud).
2.  **Environment Setup**:
    Create a `.env.local` file in the root directory if you need to override the default DB URI:
    ```
    MONGODB_URI=mongodb://localhost:27017/customer-app
    ```
3.  **Install Dependencies**:
    ```bash
    npm install
    ```
4.  **Run Locally**:
    ```bash
    npm run dev
    ```
5.  **Access the App**:
    - **Registration Form**: [http://localhost:3000](http://localhost:3000)
    - **Admin Configuration**: [http://localhost:3000/admin](http://localhost:3000/admin)

## Usage

1.  Open the Admin page (`/admin`) to configure the form fields.
2.  Add fields like Text, Email, Date, Select, Checkbox.
3.  Set labels, placeholders, and validation rules.
4.  Save the configuration.
5.  Go to the main page (`/`) to see the generated form.
6.  Fill out the form and click "Save" to register a customer.
7.  Click "Cancel" to reset the form.
