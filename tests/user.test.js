const request = require('supertest');
const app = require('../server');
const pool = require('../config/database');

describe('POST /users Integration Test', () => {

    // Unique email for every test execution
    const testUser = {
        name: 'Test User',
        email: `testuser_${Date.now()}@example.com`,
        password: 'test12345'
    };

    test('should create a new user and store it in PostgreSQL', async () => {

        try {
            // Send POST request to the actual API
            const response = await request(app)
                .post('/users')
                .send(testUser);

            // Verify API response
            expect(response.status).toBe(201);
            expect(response.body.message).toBe(
                'User registered successfully'
            );

            expect(response.body.user.name).toBe(testUser.name);
            expect(response.body.user.email).toBe(testUser.email);

            // Verify that user exists in the real database
            const result = await pool.query(
                'SELECT * FROM users WHERE email = $1',
                [testUser.email]
            );

            expect(result.rows.length).toBe(1);
            expect(result.rows[0].name).toBe(testUser.name);

            // Verify password was hashed
            expect(result.rows[0].password).not.toBe(
                testUser.password
            );

            console.log('User successfully stored in PostgreSQL!');

        } finally {
            // Clean up test data
            await pool.query(
                'DELETE FROM users WHERE email = $1',
                [testUser.email]
            );

            console.log('Test user deleted from database!');
        }
    });
});

// Close database connection after all tests
afterAll(async () => {
    await pool.end();
});