# NGO Saathi Backend

This is the backend service for the NGO Saathi application, which helps manage NGOs, campaigns, events, resources, volunteers, and donations.

## Database Collections

The system uses the following MongoDB collections:

1. **NGO_Auth** - Authentication information for NGOs
2. **NGO_Details** - Detailed information about NGOs
3. **NGO_Campaign** - Campaigns created by NGOs
4. **NGO_Event** - Events organized by NGOs
5. **NGO_Resource** - Resources needed by NGOs
6. **NGO_Volunteer** - Volunteers working with NGOs
7. **NGO_Analytics** - Analytics data for NGOs
8. **User_Credentials** - User authentication information
9. **Donation_History** - Record of donations
10. **Donation_Section_cards** - Cards displayed in the donation section
11. **contact_section** - Contact form submissions
12. **Tesimonial_Card** - Testimonials from users
13. **NewsLetter_Section** - Newsletter subscriptions

## Initializing the Database

There are multiple ways to ensure all collections are created in the database:

### Option 1: Server Startup

When you start the server using `npm start` or `npm run dev`, all collections will be automatically initialized during the connection to MongoDB.

### Option 2: Using the Init Script

You can manually initialize all collections by running:

```bash
npm run init-db
```

This command will:
1. Connect to the MongoDB database
2. Import all model files
3. Create all collections if they don't exist
4. Display a list of all collections in the database

### Option 3: Using the Utility File

You can also run the collection initialization utility directly:

```bash
node Utils/createCollections.js
```

## Environment Variables

Make sure you have the following environment variables set in your `.env` file:

- `mongo_db_url`: MongoDB connection URL
- `port_no`: Port number for the server

## Running the Server

```bash
# Install dependencies
npm install

# Initialize database collections
npm run init-db

# Start the server in development mode
npm run dev

# Start the server in production mode
npm start
``` 