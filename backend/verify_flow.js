const axios = require('axios');
const fs = require('fs');
const FormData = require('form-data');
const path = require('path');

const API_URL = 'http://localhost:5000/api';

const log = (msg) => console.log(`[TEST] ${msg}`);
const error = (msg, err) => console.error(`[ERROR] ${msg}`, err.response?.data || err.message);

async function runTest() {
    try {
        log('Starting verification flow...');

        // 1. Register User A (Owner)
        const userAEmail = `owner_${Date.now()}@test.com`;
        const userAPassword = 'password123';
        log(`Registering User A: ${userAEmail}`);

        const registerA = await axios.post(`${API_URL}/auth/register`, {
            email: userAEmail,
            password: userAPassword,
            name: 'User A Owner'
        });
        const tokenA = registerA.data.token;
        log('User A registered.');

        // 2. Upload Report for User A
        log('Uploading report for User A...');
        const formData = new FormData();
        const dummyFilePath = path.join(__dirname, 'dummy_test_file.jpg');
        // Create a dummy file that mimics an image (although content is text, multer checks extension/mime)
        fs.writeFileSync(dummyFilePath, 'dummy image content');

        formData.append('file', fs.createReadStream(dummyFilePath));
        formData.append('title', 'Test Shared Report');
        formData.append('reportType', 'Lab');
        formData.append('reportDate', '2023-01-01');

        const uploadRes = await axios.post(`${API_URL}/reports/upload`, formData, {
            headers: {
                ...formData.getHeaders(),
                'Authorization': `Bearer ${tokenA}`
            }
        });
        const reportId = uploadRes.data.report.id;
        log(`Report uploaded. ID: ${reportId}`);

        // 3. Register User B (Recipient)
        const userBEmail = `recipient_${Date.now()}@test.com`;
        log(`Registering User B: ${userBEmail}`);

        const registerB = await axios.post(`${API_URL}/auth/register`, {
            email: userBEmail,
            password: 'password123',
            name: 'User B Recipient'
        });
        const tokenB = registerB.data.token;
        log('User B registered.');

        // 4. Share Report with User B
        log('Sharing report with User B...');
        await axios.post(`${API_URL}/sharing/grant`, {
            reportId: reportId,
            sharedWithEmail: userBEmail,
            accessRole: 'viewer'
        }, {
            headers: { 'Authorization': `Bearer ${tokenA}` }
        });
        log('Report shared.');

        // 5. Verify User B can see it
        log('Checking User B shared reports...');
        const sharedRes = await axios.get(`${API_URL}/sharing/shared-with-me`, {
            headers: { 'Authorization': `Bearer ${tokenB}` }
        });

        const sharedReports = sharedRes.data.sharedReports;
        const found = sharedReports.find(r => r.id === reportId);

        if (found) {
            log('✅ SUCCESS: User B found the shared report!');
            log(`Report Details: Title="${found.title}", Owner="${found.owner_name}"`);
        } else {
            console.error('❌ FAILURE: Shared report not found in User B list.');
            process.exit(1);
        }

        // Cleanup
        fs.unlinkSync(dummyFilePath);

    } catch (err) {
        error('Test failed', err);
        process.exit(1);
    }
}

runTest();
