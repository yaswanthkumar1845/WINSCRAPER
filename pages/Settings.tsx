// pages/Settings.tsx
import React, { useState, useEffect, useCallback } from 'react';
import Button from '../components/Button';
import LoadingSpinner from '../components/LoadingSpinner';
import { API_KEY_BILLING_DOC_LINK } from '../constants';

const Settings: React.FC = () => {
  const [apiKeyStatus, setApiKeyStatus] = useState<'checking' | 'valid' | 'invalid'>('checking');
  const [apiKeyDisplay, setApiKeyDisplay] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const checkApiKey = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const hasKey = await (window.aistudio?.hasSelectedApiKey() || Promise.resolve(false));
      setApiKeyStatus(hasKey ? 'valid' : 'invalid');
      setApiKeyDisplay(process.env.API_KEY || 'Not set');
    } catch (err: any) {
      console.error('Error checking API key:', err);
      setApiKeyStatus('invalid');
      setApiKeyDisplay('Error checking key');
      setError(`Failed to check API key status: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }, []); // Empty dependency array means this function is created once

  useEffect(() => {
    checkApiKey();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Run only once on mount

  const handleSelectApiKey = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      await (window.aistudio?.openSelectKey() || Promise.resolve());
      // Assume success and re-check the key status immediately
      // The actual process.env.API_KEY would be updated by the external system
      // A small delay or a re-fetch of some data might be needed in a real app,
      // but for prototype, we just re-check.
      await checkApiKey();
      alert('API Key selection process initiated/completed. Please verify in the application.');
    } catch (err: any) {
      console.error('Error opening API key selection:', err);
      setError(`Failed to open API key selector: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }, [checkApiKey]);

  return (
    <div className="container mx-auto py-8">
      <h1 className="text-3xl font-bold text-purple-300 mb-6">Settings & Administration</h1>

      <div className="bg-[#252538] p-6 rounded-lg shadow-md space-y-6 border border-gray-700">
        {error && (
          <div className="bg-red-900 border border-red-700 text-red-300 px-4 py-3 rounded relative text-sm" role="alert">
            <strong className="font-bold">Error!</strong>
            <span className="block sm:inline ml-2">{error}</span>
          </div>
        )}

        {/* API Key Management */}
        <div className="border-b border-gray-700 pb-6">
          <h2 className="text-xl font-semibold text-gray-100 mb-4">Gemini API Key Management</h2>
          <p className="text-gray-400 mb-4">
            To use advanced AI features with Gemini, you need a valid API key, preferably from a paid Google Cloud project.
            The system automatically injects <code>process.env.API_KEY</code>.
          </p>

          {loading ? (
            <LoadingSpinner size="md" className="my-4" />
          ) : (
            <div className="flex items-center space-x-4 mb-4">
              <span className="text-lg font-medium text-gray-300">Current API Key Status:</span>
              <span
                className={`px-3 py-1 rounded-full text-sm font-semibold ${
                  apiKeyStatus === 'valid'
                    ? 'bg-green-700 text-green-100'
                    : apiKeyStatus === 'invalid'
                    ? 'bg-red-700 text-red-100'
                    : 'bg-yellow-700 text-yellow-100'
                }`}
              >
                {apiKeyStatus === 'valid' ? 'Valid (or detected)' : apiKeyStatus === 'invalid' ? 'Missing/Invalid' : 'Checking...'}
              </span>
              <span className="text-sm text-gray-400 font-mono truncate max-w-xs">{apiKeyDisplay}</span>
            </div>
          )}

          <Button
            onClick={handleSelectApiKey}
            loading={loading}
            disabled={loading}
            variant="purple"
          >
            {loading ? 'Opening Selector...' : 'Select/Update API Key'}
          </Button>
          <p className="mt-4 text-sm text-gray-400">
            <a
              href={API_KEY_BILLING_DOC_LINK}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-400 hover:underline"
            >
              Learn more about Gemini API billing
            </a>{' '}
            (required for some advanced models).
          </p>
        </div>

        {/* Other Placeholder Settings */}
        <div className="border-b border-gray-700 pb-6">
          <h2 className="text-xl font-semibold text-gray-100 mb-4">Webhook Configuration</h2>
          <p className="text-gray-400">
            Configure webhooks to push extracted data to external systems. (Functionality for prototype)
          </p>
          <div className="mt-4 flex flex-col sm:flex-row gap-4">
            <input
              type="url"
              placeholder="Webhook URL"
              className="flex-grow bg-gray-700 text-gray-100 border border-gray-600 rounded-md shadow-sm p-2 focus:ring-purple-500 focus:border-purple-500"
              disabled
            />
            <Button variant="secondary" disabled>Save Webhook</Button>
          </div>
        </div>

        <div className="border-b border-gray-700 pb-6">
          <h2 className="text-xl font-semibold text-gray-100 mb-4">User Roles and Permissions</h2>
          <p className="text-gray-400">
            Manage user access levels and permissions within the system. (Functionality for prototype)
          </p>
          <Button variant="secondary" className="mt-4" disabled>Manage Users</Button>
        </div>

        <div>
          <h2 className="text-xl font-semibold text-gray-100 mb-4">System Configuration</h2>
          <p className="text-gray-400">
            Adjust global system parameters and default settings. (Functionality for prototype)
          </p>
          <Button variant="secondary" className="mt-4" disabled>Configure System</Button>
        </div>
      </div>
    </div>
  );
};

export default Settings;