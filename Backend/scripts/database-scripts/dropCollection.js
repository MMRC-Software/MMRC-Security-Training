import mongoose from 'mongoose';
import dotenv from 'dotenv';
import readline from 'readline';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({
    path: path.resolve(__dirname, '../../.env'),
});

async function dropCollectionInteractive() {
    try {
        await mongoose.connect(process.env.DATABASE_URL);
        console.log('🔗 MongoDB connected');

        const db = mongoose.connection.db;

        const collections = await db.listCollections().toArray();

        if (collections.length === 0) {
            console.log('❌ No collections found in the database.');
            return;
        }

        console.log('\n🔎 Existing collections:');
        collections.forEach((c, index) => {
            console.log(`${index}: ${c.name}`);
        });

        const rl = readline.createInterface({
            input: process.stdin,
            output: process.stdout,
        });

        rl.question(
            '\n👉 Enter collection number(s) (comma separated), or type ALL: ',
            async (answer) => {
                let selectedCollections = [];

                if (answer.trim().toLowerCase() === 'all') {
                    selectedCollections = collections.map((c) => c.name);
                } else {
                    const indexes = answer
                        .split(',')
                        .map((n) => parseInt(n.trim()))
                        .filter((n) => !isNaN(n) && n >= 0 && n < collections.length);

                    selectedCollections = indexes.map(
                        (i) => collections[i].name
                    );
                }

                if (selectedCollections.length === 0) {
                    console.log('❌ No valid collections selected.');
                    rl.close();
                    await mongoose.disconnect();
                    return;
                }

                console.log('\n⚠️ You selected:');
                selectedCollections.forEach((name) => console.log(`- ${name}`));

                rl.question(
                    '\n⚠️ Are you sure you want to DROP these collections? (yes/no): ',
                    async (confirm) => {
                        if (confirm.toLowerCase() === 'yes') {
                            for (const name of selectedCollections) {
                                try {
                                    await db.dropCollection(name);
                                    console.log(`✅ Dropped: ${name}`);
                                } catch (err) {
                                    console.error(
                                        `❌ Error dropping ${name}:`,
                                        err.message
                                    );
                                }
                            }
                        } else {
                            console.log('❌ Operation cancelled.');
                        }

                        rl.close();
                        await mongoose.disconnect();
                        console.log('🔌 MongoDB connection closed');
                    }
                );
            }
        );
    } catch (error) {
        console.error('❌ Error:', error);
        await mongoose.disconnect();
    }
}

dropCollectionInteractive();