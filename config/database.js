const mongoose = require('mongoose');

const connectDB = async () => {
    try {
        const conn = await mongoose.connect(process.env.MONGO_URI, {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });

        console.log(`✅ MongoDB Connected: ${conn.connection.host}`);

        // Initialize sample data if needed
        await initializeSampleData();

    } catch (error) {
        console.error('❌ Database connection error:', error);
        process.exit(1);
    }
};

const initializeSampleData = async () => {
    try {
        const Bank = require('../models/Bank');
        const User = require('../models/User');

        // Check if banks already exist
        const bankCount = await Bank.countDocuments();

        if (bankCount === 0) {
            console.log('🏦 Initializing sample banks...');

            const sampleBanks = [
                {
                    name: 'Chase Bank',
                    code: 'CHASE',
                    routingNumber: '021000021',
                    swiftCode: 'CHASUS33',
                    color: '#0066b2',
                    country: 'US',
                    supportedServices: ['transfers', 'statements', 'balance_inquiry', 'bill_pay']
                },
                {
                    name: 'Wells Fargo',
                    code: 'WF',
                    routingNumber: '121000248',
                    swiftCode: 'WFBIUS6S',
                    color: '#d71921',
                    country: 'US',
                    supportedServices: ['transfers', 'statements', 'balance_inquiry', 'bill_pay']
                },
                {
                    name: 'Bank of America',
                    code: 'BOA',
                    routingNumber: '011401533',
                    swiftCode: 'BOFAUS3N',
                    color: '#e31837',
                    country: 'US',
                    supportedServices: ['transfers', 'statements', 'balance_inquiry', 'bill_pay']
                },
                {
                    name: 'Citibank',
                    code: 'CITI',
                    routingNumber: '021001208',
                    swiftCode: 'CITIUS33',
                    color: '#056dae',
                    country: 'US',
                    supportedServices: ['transfers', 'statements', 'balance_inquiry', 'bill_pay']
                },
                {
                    name: 'TD Bank',
                    code: 'TD',
                    routingNumber: '031201360',
                    swiftCode: 'NRTHUS33',
                    color: '#00b04f',
                    country: 'US',
                    supportedServices: ['transfers', 'statements', 'balance_inquiry']
                }
            ];

            await Bank.insertMany(sampleBanks);
            console.log('✅ Sample banks initialized');
        }

        // Check if admin user exists
        const adminUser = await User.findOne({ email: 'admin@matirbank.com' });

        if (!adminUser) {
            console.log('👤 Creating admin user...');

            const admin = new User({
                name: 'Admin User',
                email: 'admin@matirbank.com',
                password: 'admin123',
                phone: '+1-555-ADMIN',
                role: 'admin'
            });

            await admin.save();
            console.log('✅ Admin user created (email: admin@matirbank.com, password: admin123)');
        }

        // Check if demo user exists
        const demoUser = await User.findOne({ email: 'demo@matirbank.com' });

        if (!demoUser) {
            console.log('👤 Creating demo user...');

            const demo = new User({
                name: 'Demo User',
                email: 'demo@matirbank.com',
                password: 'demo123',
                phone: '+1-555-DEMO',
                role: 'user'
            });

            await demo.save();
            console.log('✅ Demo user created (email: demo@matirbank.com, password: demo123)');
        }

    } catch (error) {
        console.error('❌ Error initializing sample data:', error);
    }
};

module.exports = connectDB;