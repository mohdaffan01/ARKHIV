import React, { useState, useEffect } from 'react';
import { Eye, EyeOff, Save, Trash2, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import { getApiKeyStatusApi, saveApiKeyApi, deleteApiKeyApi } from '../../api/authApi';

const detectClientProvider = (val = '') => {
  const t = val.trim();
  const lower = t.toLowerCase();
  if (
    lower === 'ollama' ||
    lower.startsWith('ollama:') ||
    /^https?:\/\/(?:localhost|127\.0\.0\.1|\[::1\])(?::\d{1,5})?(?:\/.*)?$/i.test(t)
  ) {
    return { id: 'ollama', label: 'Local Ollama' };
  }
  if (t.startsWith('gsk_')) return { id: 'groq', label: 'Groq' };
  if (t.startsWith('sk-or-')) return { id: 'openrouter', label: 'OpenRouter' };
  if (t.startsWith('sk-ant-')) return { id: 'anthropic', label: 'Anthropic Claude' };
  if (t.startsWith('AIza')) return { id: 'gemini', label: 'Google Gemini' };
  if (/^sk-[a-f0-9]{32}$/i.test(t)) return { id: 'deepseek', label: 'DeepSeek' };
  if (t.startsWith('sk-proj-') || t.startsWith('sk-svcacct-') || t.startsWith('sk-')) {
    return { id: 'openai', label: 'OpenAI' };
  }
  return null;
};

const ApiKeysTab = ({ onCancel }) => {
  const [apiKeyInput, setApiKeyInput] = useState('');
  const [showApiKey, setShowApiKey] = useState(false);
  const [apiKeyStatus, setApiKeyStatus] = useState({
    hasCustomKey: false,
    maskedKey: null,
    provider: null,
    providerLabel: null,
    serverKeyAvailable: false,
  });
  const [isSavingApiKey, setIsSavingApiKey] = useState(false);
  const [apiKeySuccess, setApiKeySuccess] = useState('');
  const [apiKeyError, setApiKeyError] = useState('');

  const detectedInputProvider = detectClientProvider(apiKeyInput);

  useEffect(() => {
    let mounted = true;
    getApiKeyStatusApi()
      .then((res) => {
        if (!mounted) return;
        setApiKeyStatus({
          hasCustomKey: Boolean(res?.hasCustomKey),
          maskedKey: res?.maskedKey || null,
          provider: res?.provider || null,
          providerLabel: res?.providerLabel || null,
          serverKeyAvailable: Boolean(res?.serverKeyAvailable),
        });
      })
      .catch((err) => {
        if (!mounted) return;
        setApiKeyError(err.response?.data?.message || 'Could not load API key status.');
      });
    return () => {
      mounted = false;
    };
  }, []);

  const handleSaveApiKey = async (e) => {
    e.preventDefault();
    setApiKeyError('');
    setApiKeySuccess('');

    const trimmed = apiKeyInput.trim();
    if (!trimmed) {
      setApiKeyError('Please enter an API key or type "ollama" for local LLM.');
      return;
    }
    const detected = detectClientProvider(trimmed);
    if (!detected) {
      setApiKeyError(
        'Unsupported key format. Supported: Gemini, Groq, OpenRouter, Claude, DeepSeek, OpenAI, or "ollama".'
      );
      return;
    }
    if (
      detected.id !== 'ollama' &&
      (trimmed.length < 20 || trimmed.length > 256 || /\s/.test(trimmed))
    ) {
      setApiKeyError('Invalid key format. Must be 20–256 characters with no spaces.');
      return;
    }

    try {
      setIsSavingApiKey(true);
      const res = await saveApiKeyApi(trimmed);
      setApiKeyStatus((prev) => ({
        ...prev,
        hasCustomKey: true,
        maskedKey: res?.maskedKey || null,
        provider: res?.provider || null,
        providerLabel: res?.providerLabel || null,
      }));
      setApiKeyInput('');
      setShowApiKey(false);
      setApiKeySuccess(res?.message || 'API key saved securely!');
    } catch (err) {
      setApiKeyError(err.response?.data?.message || err.message || 'Failed to save API key.');
    } finally {
      setIsSavingApiKey(false);
    }
  };

  const handleRemoveApiKey = async () => {
    setApiKeyError('');
    setApiKeySuccess('');
    try {
      setIsSavingApiKey(true);
      const res = await deleteApiKeyApi();
      setApiKeyStatus({
        hasCustomKey: false,
        maskedKey: null,
        provider: null,
        providerLabel: null,
        serverKeyAvailable: Boolean(res?.serverKeyAvailable),
      });
      setApiKeyInput('');
      setApiKeySuccess('Custom API key removed. Reverted to server default.');
    } catch (err) {
      setApiKeyError(err.response?.data?.message || err.message || 'Failed to remove API key.');
    } finally {
      setIsSavingApiKey(false);
    }
  };

  return (
    <div className="profile-modal-section">
      {apiKeyError && (
        <div className="flyout-alert error">
          <AlertCircle size={15} />
          <span>{apiKeyError}</span>
        </div>
      )}

      {apiKeySuccess && (
        <div className="flyout-alert success">
          <CheckCircle size={15} />
          <span>{apiKeySuccess}</span>
        </div>
      )}

      <form onSubmit={handleSaveApiKey} className="profile-modal-form api-key-form-card">
        <div className="form-group">
          <div className="api-key-label-row">
            <label htmlFor="modal-gemini-api-key">Paste API Key</label>
            {apiKeyInput.trim().length >= 4 && (
              <span
                className={`api-key-detected-badge ${
                  detectedInputProvider ? 'valid' : 'unknown'
                }`}
              >
                {detectedInputProvider
                  ? `Detected: ${detectedInputProvider.label}`
                  : 'Unsupported prefix'}
              </span>
            )}
          </div>
          <div className="password-input-wrapper">
            <input
              id="modal-gemini-api-key"
              type={showApiKey ? 'text' : 'password'}
              className="flyout-input"
              value={apiKeyInput}
              onChange={(e) => setApiKeyInput(e.target.value)}
              autoComplete="off"
            />
            <button
              type="button"
              className="btn-password-toggle"
              onClick={() => setShowApiKey(!showApiKey)}
              aria-label={showApiKey ? 'Hide API key' : 'Show API key'}
            >
              {showApiKey ? <EyeOff size={14} /> : <Eye size={14} />}
            </button>
          </div>
        </div>

        <div className="flyout-form-actions">
          {apiKeyStatus.hasCustomKey && (
            <button
              type="button"
              className="btn-api-key-remove"
              onClick={handleRemoveApiKey}
              disabled={isSavingApiKey}
              title="Remove saved API key"
            >
              <Trash2 size={14} />
              <span>Remove</span>
            </button>
          )}
          <button
            type="button"
            className="btn-flyout-cancel"
            onClick={onCancel}
            disabled={isSavingApiKey}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="btn-flyout-save"
            disabled={isSavingApiKey || !apiKeyInput.trim()}
          >
            {isSavingApiKey ? (
              <>
                <Loader2 size={14} className="spinner" />
                <span>Saving...</span>
              </>
            ) : (
              <>
                <Save size={14} />
                <span>Save API Key</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ApiKeysTab;
