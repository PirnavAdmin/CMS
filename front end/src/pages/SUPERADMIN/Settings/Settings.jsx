import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Header from "../../../components/superadmin/Header";
import PasswordField from "../../../components/PasswordField";
import PaymentAdministration from "../../../components/payments/PaymentAdministration";
import { useToast } from "../../../components/ToastProvider";
import BrandingSettingsTab from "./BrandingSettingsTab";
import {
  fetchSettings,
  updateEmailSettings,
  updateGeneralSettings,
  updatePaymentSettings,
  updateSmsSettings,
} from "../superAdminApi";
import { cacheGlobalSettings } from "../../../config/api";
import {
  DEFAULT_APP_NAME,
  DEFAULT_BRANDING_TEMPLATES,
  setAppBrandingName,
  useAppBranding,
} from "../../../config/appBranding";
import {
  validateEmailCom,
  validateEmail,
  validateNumeric,
  validateText,
} from "../../../utils/validation";

const tabs = ["General Settings", "Branding Settings", "Email Settings", "SMS Settings", "Payment Settings"];

const sectionByTab = {
  "General Settings": "general",
  "Email Settings": "email",
  "SMS Settings": "sms",
  "Payment Settings": "payment",
};

const updateBySection = {
  general: updateGeneralSettings,
  email: updateEmailSettings,
  sms: updateSmsSettings,
  payment: updatePaymentSettings,
};

const defaultSettings = {
  general: {
    appName: DEFAULT_APP_NAME,
    timezone: "Asia/Kolkata",
    currency: "INR",
    name: DEFAULT_APP_NAME,
    status: "Enabled",
    notes: "Update general settings used across all clinics.",
    supportEmail: "",
    supportPhone: "",
    address: "",
  },
  branding: {
    ...DEFAULT_BRANDING_TEMPLATES,
  },
  email: {
    name: "",
    fromEmail: "",
    smtpHost: "",
    smtpPort: "",
    username: "",
    password: "",
    status: "",
    notes: "",
  },
  sms: {
    name: "",
    provider: "",
    senderId: "",
    apiKey: "",
    apiSecret: "",
    status: "",
    notes: "",
  },
  payment: {
    name: "",
    provider: "",
    merchantId: "",
    publicKey: "",
    secretKey: "",
    mode: "",
    status: "",
    notes: "",
  },
};

const timezones = ["Asia/Kolkata", "UTC", "Asia/Dubai", "Europe/London", "America/New_York"];
const currencies = ["INR", "USD", "AED", "EUR", "GBP"];
const humanReadableSettingsFields = new Set([
  "appName",
  "name",
  "provider",
  "notes",
]);

const fieldsBySection = {
  general: [
    { name: "appName", label: "App Name", required: true },
    { name: "timezone", label: "Timezone", type: "select", options: timezones },
    { name: "currency", label: "Currency", type: "select", options: currencies },
    { name: "status", label: "Status", type: "select", options: ["", "Enabled", "Disabled"] },
    { name: "notes", label: "Configuration Notes", type: "textarea", full: true },
    { name: "supportEmail", label: "Support Email", type: "email", emailValidation: "general", section: "contact", allowEmpty: true },
    { name: "supportPhone", label: "Support Phone", type: "tel", inputMode: "tel", section: "contact" },
    { name: "address", label: "Office Address", type: "textarea", full: true, section: "contact" },
  ],
  email: [
    { name: "name", label: "Sender Name", required: true },
    { name: "fromEmail", label: "From Email", type: "email", required: true },
    { name: "smtpHost", label: "SMTP Host", required: true },
    { name: "smtpPort", label: "SMTP Port", type: "number", required: true },
    { name: "username", label: "SMTP Username" },
    { name: "password", label: "SMTP Password", type: "password" },
    { name: "status", label: "Status", type: "select", options: ["", "Enabled", "Disabled"] },
    { name: "notes", label: "Configuration Notes", type: "textarea", full: true },
  ],
  sms: [
    { name: "name", label: "Configuration Name", required: true },
    { name: "provider", label: "Provider", required: true },
    { name: "senderId", label: "Sender ID" },
    { name: "apiKey", label: "API Key", required: true },
    { name: "apiSecret", label: "API Secret", type: "password" },
    { name: "status", label: "Status", type: "select", options: ["", "Enabled", "Disabled"] },
    { name: "notes", label: "Configuration Notes", type: "textarea", full: true },
  ],
  payment: [
    { name: "name", label: "Configuration Name", required: true },
    { name: "provider", label: "Gateway Provider", required: true },
    { name: "merchantId", label: "Merchant ID" },
    { name: "publicKey", label: "Public Key" },
    { name: "secretKey", label: "Secret Key", type: "password" },
    { name: "mode", label: "Mode", type: "select", options: ["", "Test", "Live"] },
    { name: "status", label: "Status", type: "select", options: ["", "Enabled", "Disabled"] },
    { name: "notes", label: "Configuration Notes", type: "textarea", full: true },
  ],
};

function Settings() {
  const { appName: currentAppName } = useAppBranding();
  const toast = useToast();
  const [activeTab, setActiveTab] = useState(tabs[0]);
  const [settings, setSettings] = useState(defaultSettings);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const activeSection = sectionByTab[activeTab];
  const activeSettings = settings[activeSection] || defaultSettings[activeSection];

  useEffect(() => {
    let active = true;

    const loadSettings = async () => {
      setLoading(true);
      setError("");

      try {
        const data = await fetchSettings();
        if (active) {
          setSettings({
            general: { ...defaultSettings.general, ...data.general },
            branding: { ...defaultSettings.branding, ...data.branding },
            email: { ...defaultSettings.email, ...data.email },
            sms: { ...defaultSettings.sms, ...data.sms },
            payment: { ...defaultSettings.payment, ...data.payment },
          });
        }
      } catch (requestError) {
        if (active) setError(requestError.message || "Unable to load settings.");
      } finally {
        if (active) setLoading(false);
      }
    };

    loadSettings();

    return () => {
      active = false;
    };
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setSuccess("");
    setSettings((current) => ({
      ...current,
      [activeSection]: {
        ...current[activeSection],
        [name]: value,
      },
    }));
  };

  const handleSave = async (event) => {
    event.preventDefault();
    const requiredField = fieldsBySection[activeSection].find((field) => {
      if (!field.required) return false;
      return !String(activeSettings[field.name] || "").trim();
    });

    if (requiredField) {
      setError(`${requiredField.label} is required.`);
      setSuccess("");
      return;
    }

    const textField = fieldsBySection[activeSection].find((field) => {
      if (field.type === "select" || field.type === "password") {
        return false;
      }

      const rawValue = activeSettings[field.name];
      if (field.allowEmpty && !String(rawValue || "").trim()) return false;
      if (!rawValue) return false;

      if (field.type === "email") {
        const validator = field.emailValidation === "general" ? validateEmail : validateEmailCom;
        return Boolean(validator(activeSettings[field.name], field.label));
      }

      if (field.type === "number") {
        return Boolean(validateNumeric(activeSettings[field.name], field.label));
      }

      if (!humanReadableSettingsFields.has(field.name)) return false;

      return Boolean(validateText(activeSettings[field.name], field.label));
    });

    if (textField) {
      const value = activeSettings[textField.name];
      const message =
        textField.type === "email"
          ? (textField.emailValidation === "general"
            ? validateEmail(value, textField.label)
            : validateEmailCom(value, textField.label))
          : textField.type === "number"
            ? validateNumeric(value, textField.label)
            : humanReadableSettingsFields.has(textField.name)
              ? validateText(value, textField.label)
              : "";
      setError(message);
      setSuccess("");
      return;
    }

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      await updateBySection[activeSection](activeSettings);
      const nextSettings = {
        ...settings,
        [activeSection]: {
          ...settings[activeSection],
          ...activeSettings,
        },
      };
      const appName = String(nextSettings?.general?.appName || "").trim();
      if (activeSection === "general" && appName) {
        nextSettings.branding = {
          ...(nextSettings.branding || defaultSettings.branding),
          appName,
        };
      }
      setSettings(nextSettings);
      cacheGlobalSettings(nextSettings);
      if (appName) setAppBrandingName(appName);
      setSuccess(`${activeTab} saved and applied system-wide.`);
      if (activeSection === "general") {
        toast.success("Website contact information saved successfully.");
      }
      setTimeout(() => setSuccess(""), 3000);
    } catch (requestError) {
      const message = requestError.message || "Unable to save settings.";
      setError(message);
      if (activeSection === "general") {
        toast.error(`Website contact information could not be saved. ${message}`);
      }
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="sa-state">Loading settings...</div>;
  }

  if (activeTab === "Branding Settings") {
    return (
      <>
        <Header title="System Settings" subtitle="Configure global platform preferences." />
        <div className="sa-panel sa-settings-form">
          <div className="sa-tabs">
            {tabs.map((tab) => (
              <button
                type="button"
                key={tab}
                className={`sa-tab ${activeTab === tab ? "active" : ""}`}
                onClick={() => {
                  setActiveTab(tab);
                  setError("");
                  setSuccess("");
                }}
              >
                {tab}
              </button>
            ))}
          </div>
          <BrandingSettingsTab
            initialBranding={settings.branding}
            onSaved={(savedBranding) => {
              const savedAppName = String(savedBranding?.appName || "").trim() || DEFAULT_APP_NAME;
              setSettings((current) => {
                const updated = {
                  ...current,
                  general: {
                    ...current.general,
                    appName: savedAppName,
                    name: savedAppName,
                  },
                  branding: {
                    ...defaultSettings.branding,
                    ...savedBranding,
                    appName: savedAppName,
                  },
                };
                cacheGlobalSettings(updated);
                return updated;
              });
            }}
          />
        </div>
      </>
    );
  }

  if (activeTab === "Payment Settings") {
    return <>
      <Header title="System Settings" subtitle="Configure global platform preferences." />
      <div className="sa-panel sa-settings-form">
        <div className="sa-tabs">
          {tabs.map((tab) => <button type="button" key={tab} className={`sa-tab ${activeTab === tab ? "active" : ""}`} onClick={() => setActiveTab(tab)}>{tab}</button>)}
        </div>
      </div>
      <PaymentAdministration scope="cms" canEdit settingsOnly />
    </>;
  }

  const activeFields = fieldsBySection[activeSection];
  const standardFields = activeSection === "general"
    ? activeFields.filter((field) => field.section !== "contact")
    : activeFields;
  const contactFields = activeSection === "general"
    ? activeFields.filter((field) => field.section === "contact")
    : [];

  const renderSettingsField = (field) => (
    <div
      className={`sa-form-field ${field.full ? "sa-form-field-full" : ""}`}
      key={`${activeSection}-${field.name}`}
    >
      <label>{field.label}</label>
      {field.type === "textarea" ? (
        <textarea name={field.name} value={activeSettings[field.name] || ""} onChange={handleChange} />
      ) : field.type === "select" ? (
        <select name={field.name} value={activeSettings[field.name] ?? field.options[0]} onChange={handleChange}>
          {field.options.map((option) => (
            <option key={option || "empty"} value={option}>{option || "Select"}</option>
          ))}
        </select>
      ) : field.type === "password" ? (
        <PasswordField
          name={field.name}
          value={activeSettings[field.name] || ""}
          onChange={handleChange}
          required={field.required}
        />
      ) : (
        <input
          name={field.name}
          type={field.type || "text"}
          inputMode={field.inputMode}
          value={activeSettings[field.name] || ""}
          onChange={handleChange}
          required={field.required}
        />
      )}
    </div>
  );

  return (
    <>
      <Header title="System Settings" subtitle="Configure global platform preferences." />

      <form className="sa-panel sa-settings-form" onSubmit={handleSave} noValidate>
        <div className="sa-tabs">
          {tabs.map((tab) => (
            <button
              type="button"
              key={tab}
              className={`sa-tab ${activeTab === tab ? "active" : ""}`}
              onClick={() => {
                setActiveTab(tab);
                setError("");
                setSuccess("");
              }}
            >
              {tab}
            </button>
          ))}
        </div>

        {error ? <div className="sa-state sa-state--error">{error}</div> : null}
        {success ? <div className="sa-state">{success}</div> : null}

        <div className="sa-form-grid">{standardFields.map(renderSettingsField)}</div>

        {contactFields.length ? (
          <section className="sa-form-section">
            <h2 style={{ margin: "0 0 14px", fontSize: 18 }}>Website Contact Information</h2>
            <div className="sa-form-grid">{contactFields.map(renderSettingsField)}</div>
          </section>
        ) : null}

        <div className="sa-page-actions" style={{ marginTop: 14 }}>
          <button className="sa-btn sa-btn-primary" disabled={saving}>
            {saving ? "Applying..." : "Save Config"}
          </button>
        </div>
      </form>
      <p>{currentAppName} merchant details are managed in <Link to="/superadmin/subscriptions?tab=payments">Subscriptions → {currentAppName} subscription payments</Link>.</p>
    </>
  );
}

export default Settings;
