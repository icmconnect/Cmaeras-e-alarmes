// backend/tests/integration.test.js
const hddmasterService = require('../src/services/hddmaster.service');

// Mock do axios para testes
jest.mock('axios');

describe('HDDMaster Integration Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should get cameras from HDDMaster', async () => {
    const mockCameras = [
      { id: '1', name: 'Camera 1', status: 'online' },
      { id: '2', name: 'Camera 2', status: 'offline' }
    ];

    const axios = require('axios');
    axios.mockResolvedValue({ data: mockCameras });

    const result = await hddmasterService.getCameras();
    expect(result).toEqual(mockCameras);
    expect(axios).toHaveBeenCalledWith(
      expect.objectContaining({
        url: expect.stringContaining('/cameras'),
        headers: expect.objectContaining({
          Authorization: expect.stringContaining('Bearer')
        })
      })
    );
  });

  it('should handle errors gracefully', async () => {
    const axios = require('axios');
    axios.mockRejectedValue(new Error('Network error'));

    await expect(hddmasterService.getCameras()).rejects.toThrow();
  });
});
