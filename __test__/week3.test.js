import { describe, it, expect } from 'vitest';
import fetch from 'node-fetch';
import { testData, getAPIUrl, getToken } from './setup.js';

const API_URL = getAPIUrl();
const token = await getToken(API_URL);

describe('Clinician Access Request Endpoints', () => {
    it('should allow clinicians to create access requests', async () => {
        const requestBody = {
            clinicianUsername: 'physician1@stedi.com',
            customerEmail: testData.email
        };

        const res = await fetch(`${API_URL}/clinicianAccessRequest`, {
            method: 'POST',
            headers: { 
                'suresteps.session.token': token,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(requestBody)
        });
        
        expect(res.status).toBe(201);
        const data = await res.text();
        expect(data).toMatch(/Access request submitted successfully/i);
    });

    it('should allow a second clinician to create an access request', async () => {
        const requestBody = {
            clinicianUsername: 'physician2@stedi.com',
            customerEmail: testData.email
        };

        const res = await fetch(`${API_URL}/clinicianAccessRequest`, {
            method: 'POST',
            headers: { 
                'suresteps.session.token': token,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(requestBody)
        });
        
        expect(res.status).toBe(201);
        const data = await res.text();
        expect(data).toMatch(/Access request submitted successfully/i);
    });

    it('should return all clinician access requests for a user', async () => {
        const res = await fetch(`${API_URL}/clinicianAccessRequests/${testData.email}`, {
            headers: { 'suresteps.session.token': token }
        });
        
        expect(res.status).toBe(200);
        const data = await res.json();
        
        expect(Array.isArray(data)).toBe(true);
        expect(data.length).toBeGreaterThanOrEqual(2);
        
        // Check that both clinicians are in the response
        const clinicianUsernames = data.map(request => request.clinicianUsername);
        expect(clinicianUsernames).toContain('physician1@stedi.com');
        expect(clinicianUsernames).toContain('physician2@stedi.com');
        
        // Verify the structure of access request objects
        data.forEach(request => {
            expect(request).toHaveProperty('clinicianUsername');
            expect(request).toHaveProperty('customerEmail');
            expect(request).toHaveProperty('requestDate');
            expect(request).toHaveProperty('status');
            
            expect(request.customerEmail).toBe(testData.email);
            expect(typeof request.requestDate).toBe('string');
            expect(['pending', 'approved', 'denied']).toContain(request.status);
        });
    });

    it('should handle invalid request data gracefully', async () => {
        const invalidRequestBody = {
            clinicianUsername: '', // Empty username
            customerEmail: testData.email
        };

        const res = await fetch(`${API_URL}/clinicianAccessRequest`, {
            method: 'POST',
            headers: { 
                'suresteps.session.token': token,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(invalidRequestBody)
        });
        
        expect([400, 500]).toContain(res.status);
    });

    it('should require authentication for access request creation', async () => {
        const requestBody = {
            clinicianUsername: 'physician3@stedi.com',
            customerEmail: testData.email
        };

        const res = await fetch(`${API_URL}/clinicianAccessRequest`, {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json'
                // No authentication token
            },
            body: JSON.stringify(requestBody)
        });
        
        expect([401, 403]).toContain(res.status);
    });

    it('should require authentication for getting access requests', async () => {
        const res = await fetch(`${API_URL}/clinicianAccessRequests/${testData.email}`, {
            // No authentication headers
        });
        
        expect([401, 403]).toContain(res.status);
    });

    it('should handle requests for non-existent users', async () => {
        const res = await fetch(`${API_URL}/clinicianAccessRequests/nonexistent@example.com`, {
            headers: { 'suresteps.session.token': token }
        });
        
        // Should return empty array or 404, depending on implementation
        expect([200, 404]).toContain(res.status);
        
        if (res.status === 200) {
            const data = await res.json();
            expect(Array.isArray(data)).toBe(true);
        }
    });
});
