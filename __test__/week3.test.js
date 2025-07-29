import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import fetch from 'node-fetch';
import { testData, getAPIUrl, getToken } from './setup.js';

const API_URL = getAPIUrl();
const token = await getToken(API_URL);

// Generate random email addresses for clinicians to avoid conflicts
const generateRandomEmail = (prefix) => `${prefix}-${Math.random().toString(36).substring(2, 15)}@stedi.com`;

const testClinicians = {
    physician1: generateRandomEmail('physician1'),
    physician2: generateRandomEmail('physician2'),
    physician3: generateRandomEmail('physician3'),
    nonexistent: generateRandomEmail('nonexistent')
};

// Track requests created during tests for cleanup
const createdRequests = [];

// Helper function to create a request and track it for cleanup
const createAndTrackRequest = async (clinicianUsername, customerEmail = testData.email) => {
    const requestBody = { clinicianUsername, customerEmail };
    
    const res = await fetch(`${API_URL}/clinicianAccessRequest`, {
        method: 'POST',
        headers: { 
            'suresteps-session-token': token,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(requestBody)
    });
    
    if (res.status === 201) {
        createdRequests.push(requestBody);
    }
    
    return res;
};

// Helper function to delete a request
const deleteRequest = async (clinicianUsername, customerEmail = testData.email) => {
    const requestBody = { clinicianUsername, customerEmail };
    
    return await fetch(`${API_URL}/clinicianAccessRequest`, {
        method: 'DELETE',
        headers: { 
            'suresteps-session-token': token,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(requestBody)
    });
};

// Cleanup function to remove all created requests
afterAll(async () => {
    console.log('Cleaning up test requests...');
    for (const request of createdRequests) {
        try {
            await deleteRequest(request.clinicianUsername, request.customerEmail);
        } catch (error) {
            console.log(`Failed to cleanup request for ${request.clinicianUsername}: ${error.message}`);
        }
    }
    createdRequests.length = 0; // Clear the array
});

describe('Clinician Access Request Endpoints', () => {
    it('should allow clinicians to create access requests', async () => {
        const res = await createAndTrackRequest(testClinicians.physician1);
        
        expect(res.status).toBe(201);
        const data = await res.text();
        expect(data).toMatch(/Access request submitted successfully/i);
    });

    it('should allow a second clinician to create an access request', async () => {
        const res = await createAndTrackRequest(testClinicians.physician2);
        
        expect(res.status).toBe(201);
        const data = await res.text();
        expect(data).toMatch(/Access request submitted successfully/i);
    });

    it('should return all clinician access requests for a user', async () => {
        const res = await fetch(`${API_URL}/clinicianAccessRequests/${testData.email}`, {
            headers: { 'suresteps-session-token': token }
        });
        
        expect(res.status).toBe(200);
        const data = await res.json();
        
        expect(Array.isArray(data)).toBe(true);
        expect(data.length).toBeGreaterThanOrEqual(2);
        
        // Check that both clinicians are in the response
        const clinicianUsernames = data.map(request => request.clinicianUsername);
        expect(clinicianUsernames).toContain(testClinicians.physician1);
        expect(clinicianUsernames).toContain(testClinicians.physician2);
        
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

    it('should allow deletion of pending access requests', async () => {
        // Create a request to delete (this will be tracked and cleaned up)
        const createRes = await createAndTrackRequest(testClinicians.physician3);
        expect(createRes.status).toBe(201);

        // Now delete the request
        const deleteRes = await deleteRequest(testClinicians.physician3);
        
        expect(deleteRes.status).toBe(200);
        const data = await deleteRes.text();
        expect(data).toMatch(/Access request deleted successfully/i);

        // Remove from tracking since we manually deleted it
        const index = createdRequests.findIndex(req => req.clinicianUsername === testClinicians.physician3);
        if (index > -1) {
            createdRequests.splice(index, 1);
        }

        // Verify the request is no longer in the list
        const getRes = await fetch(`${API_URL}/clinicianAccessRequests/${testData.email}`, {
            headers: { 'suresteps-session-token': token }
        });
        
        expect(getRes.status).toBe(200);
        const requests = await getRes.json();
        const deletedRequest = requests.find(req => req.clinicianUsername === testClinicians.physician3);
        expect(deletedRequest).toBeUndefined();
    });

    it('should handle deletion of non-existent access requests', async () => {
        const deleteRes = await deleteRequest(testClinicians.nonexistent);
        
        // Should return 404 or 400 for non-existent request
        expect([400, 404]).toContain(deleteRes.status);
    });

    it('should require authentication for access request deletion', async () => {
        const requestBody = {
            clinicianUsername: testClinicians.physician1,
            customerEmail: testData.email
        };

        const res = await fetch(`${API_URL}/clinicianAccessRequest`, {
            method: 'DELETE',
            headers: { 
                'Content-Type': 'application/json'
                // No authentication token
            },
            body: JSON.stringify(requestBody)
        });
        
        expect([401, 403]).toContain(res.status);
    });

    it('should handle invalid delete request data gracefully', async () => {
        const invalidRequestBody = {
            clinicianUsername: '', // Empty username
            customerEmail: testData.email
        };

        const res = await fetch(`${API_URL}/clinicianAccessRequest`, {
            method: 'DELETE',
            headers: { 
                'suresteps-session-token': token,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(invalidRequestBody)
        });
        
        expect([400, 500]).toContain(res.status);
    });

    it('should handle invalid request data gracefully', async () => {
        const invalidRequestBody = {
            clinicianUsername: '', // Empty username
            customerEmail: testData.email
        };

        const res = await fetch(`${API_URL}/clinicianAccessRequest`, {
            method: 'POST',
            headers: { 
                'suresteps-session-token': token,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(invalidRequestBody)
        });
        
        expect([400, 500]).toContain(res.status);
    });

    it('should require authentication for access request creation', async () => {
        const requestBody = {
            clinicianUsername: generateRandomEmail('test-physician'),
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
            headers: { 'suresteps-session-token': token }
        });
        
        // Should return empty array or 404, depending on implementation
        expect([200, 404]).toContain(res.status);
        
        if (res.status === 200) {
            const data = await res.json();
            expect(Array.isArray(data)).toBe(true);
        }
    });
});
