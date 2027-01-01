import React, { useMemo, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  Activity,
  ArrowRight,
  Building2,
  CalendarCheck,
  CheckCircle2,
  CreditCard,
  FileText,
  FlaskConical,
  HeartPulse,
  Mail,
  MapPin,
  Phone,
  ReceiptText,
  ShieldCheck,
  Stethoscope,
  TrendingUp,
  UserCheck,
  UsersRound,
} from "lucide-react";
import cleanVideo from "../assests/clean_video.mp4";
import { useAppBranding } from "../config/appBranding";
import BrandLogo from "../components/BrandLogo";
import PublicNavbar from "../components/PublicNavbar";
import "./LandingPage.css";

// Public overview content only; clinic records remain inside authenticated portals.
const modules = [
  { icon: ShieldCheck, title: "Super Admin", badge: "Platform", text: "Manage administrators, subscription plans, access permissions, and platform reports." },
  { icon: Building2, title: "Administration", badge: "Admin", text: "Manage branches, staff, patients, appointments, subscriptions, audit logs, and revenue reports." },
  { icon: UsersRound, title: "Reception", badge: "Front Desk", text: "Register patients, book appointments, manage queues, and generate outpatient (OP), lab, and pharmacy bills." },
  { icon: Stethoscope, title: "Doctor", badge: "Consultation", text: "Review appointments and patient history, record consultations, prescribe medicines, and request tests." },
  { icon: HeartPulse, title: "Nursing", badge: "Patient Care", text: "Review assigned patients, record vitals, and maintain clinical care and medical history records." },
  { icon: FlaskConical, title: "Laboratory", badge: "Diagnostics", text: "Manage ordered tests and sample collection, record findings, attach available imaging, and print reports." },
  { icon: ReceiptText, title: "Pharmacy", badge: "Medicines & Bills", text: "Manage the medicine catalog and stock, review prescriptions, confirm dispensed quantities, and create pharmacy invoices." },
  { icon: UserCheck, title: "Patient", badge: "Self-Service Portal", text: "Register or sign in to book appointments and view prescriptions, lab reports, medical history, and bills." },
];

const flow = [
  { step: "01", stage: "Intake", title: "Register the patient", desc: "Create a patient record through reception or patient portal registration." },
  { step: "02", stage: "Scheduling", title: "Book an appointment", desc: "Select the clinic branch, consulting doctor, and available time slot." },
  { step: "03", stage: "Triage", title: "Record vitals", desc: "Nursing staff capture baseline patient vitals before the consultation." },
  { step: "04", stage: "Clinical", title: "Complete consultation", desc: "Doctors review history, record findings, and prescribe medicines or tests." },
  { step: "05", stage: "Diagnostics", title: "Process ordered tests", desc: "Laboratory staff collect samples and prepare verified test reports." },
  { step: "06", stage: "Pharmacy", title: "Dispense medicines", desc: "Pharmacy staff verify prescribed medicines and confirm dispensed quantities." },
  { step: "07", stage: "Stage or Checkout", title: "Manage bills and payments", desc: "Generate outpatient (OP), lab, and pharmacy invoices per stage or checkout." },
  { step: "08", stage: "Records", title: "Access visit records", desc: "Authorized staff and patients review summaries available to their account." },
];

const moduleFooterTargets = {
  appointments: "/#workflow-appointments",
  consultation: "/#workflow-consultations",
  consultations: "/#workflow-consultations",
  laboratory: "/#workflow-laboratory",
  lab: "/#workflow-laboratory",
  pharmacy: "/#workflow-pharmacy",
  billing: "/#workflow-billing",
};

const moduleFooterLabels = {
  appointments: "Appointments",
  consultation: "Consultations",
  consultations: "Consultations",
  laboratory: "Laboratory",
  lab: "Laboratory",
  pharmacy: "Pharmacy",
  billing: "Billing",
};

const normalizeFooterTopic = (topic) =>
  String(topic || "").trim().toLowerCase().replace(/[^a-z]+/g, "");

const sanitizePhoneHref = (value) => {
  const trimmed = String(value || "").trim();
  const digits = trimmed.replace(/\D/g, "");
  if (!digits) return "";
  return trimmed.startsWith("+") ? `+${digits}` : digits;
};

const isValidEmail = (value) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value || "").trim());

function getLocalGreeting(date = new Date()) {
  const hour = date.getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

function LandingPage() {
  const { pathname } = useLocation();
  const normalizedPath =
    String(pathname || "/").trim().toLowerCase().replace(/\/+$/, "") || "/";
  const isHome = normalizedPath === "/";
  const showModules = isHome || normalizedPath === "/features" || normalizedPath === "/modules";
  const showReports = isHome || normalizedPath === "/reports";
  const showContact = normalizedPath === "/contact";
  const { appName, branding, isBrandingLoaded } = useAppBranding();
  const videoRef = useRef(null);
  const [isVideoLoaded, setIsVideoLoaded] = useState(false);
  const localGreeting = useMemo(() => getLocalGreeting(), []);
  const isDefaultHeroTitle =
    String(branding?.heroHeading || "").trim() === "One Workspace, From Booking to Billing.";
  const footerHeadingText = String(
    branding?.footerHeading || "Appointments | Consultations | Lab | Pharmacy | Billing"
  ).trim();
  const footerTopicItems = footerHeadingText.includes("|")
    ? footerHeadingText.split("|").map((item) => item.trim()).filter(Boolean)
    : [];
  const supportEmail = String(branding?.supportEmail || "").trim();
  const supportPhone = String(branding?.supportPhone || "").trim();
  const officeAddress = String(branding?.address || "").trim();
  const phoneHref = sanitizePhoneHref(supportPhone);
  const emailHref = isValidEmail(supportEmail) ? `mailto:${supportEmail}` : "";
  const hasContactInfo = Boolean(supportEmail || supportPhone || officeAddress);

  return (
    <main className="landing-page">
      <PublicNavbar />
      <div className="landing-main-content">
      {/* HERO SECTION WITH VIDEO BACKGROUND */}
      {isHome ? (
        <section className="landing-hero">
          <div className="landing-video-container">
            <video
              ref={videoRef}
              className={`landing-hero-video ${isVideoLoaded ? "loaded" : ""}`}
              autoPlay
              loop
              muted
              playsInline
              preload="auto"
              onLoadedData={() => setIsVideoLoaded(true)}
            >
              <source src={cleanVideo} type="video/mp4" />
            </video>
            <div className="landing-hero-overlay" />
            <div className="landing-hero-ambient-glow" />
            <div className="landing-hero-grid-mesh" />
          </div>

          {/* HERO CONTENT */}
          <div className="landing-hero-layout" id="top">
          <div className="landing-hero-content">
            {branding?.heroBadgeText ? (
              <div className="landing-hero-kicker"><span className="landing-status-dot" />{branding.heroBadgeText}</div>
            ) : null}
            <h1 className="landing-hero-title">
              {isDefaultHeroTitle ? (
                <>
                  One Workspace,<br />
                  <span className="landing-gradient-text">From Booking to Billing.</span>
                </>
              ) : (
                branding?.heroHeading || "One Workspace, From Booking to Billing."
              )}
            </h1>
            <p className="landing-hero-copy">
              {branding?.heroDescription ||
                "Bring administration, reception, doctors, nurses, laboratory staff, pharmacists, and patients together throughout every visit."}
            </p>
            <div className="landing-hero-actions">
              <Link to="/login" className="landing-cta landing-cta-primary"><span>{branding?.staffPortalButtonText || "Access Staff Portal"}</span><ArrowRight size={18} /></Link>
              <Link to="/register/patient" className="landing-cta landing-cta-secondary"><span>{branding?.patientRegisterButtonText || "Register New Patient"}</span></Link>
            </div>
            <div className="landing-hero-trust">
              <span><ShieldCheck size={15} strokeWidth={2.2} aria-hidden="true" /> Secure</span>
              <span><TrendingUp size={15} strokeWidth={2.2} aria-hidden="true" /> Scalable</span>
              <span><Building2 size={15} strokeWidth={2.2} aria-hidden="true" /> Multi-Branch</span>
              <span><UserCheck size={15} strokeWidth={2.2} aria-hidden="true" /> Role-Based Access</span>
            </div>
          </div>
          <div className="landing-dashboard-scene" aria-label={`${branding?.dashboardPreviewBrandName || appName} dashboard preview`}>
            <span className="landing-scene-pill landing-scene-pill-one" aria-hidden="true" />
            <span className="landing-scene-shield" aria-hidden="true">+</span>
            <span className="landing-scene-pill landing-scene-pill-two" aria-hidden="true" />
            <div className="landing-dashboard-window">
              <aside><strong><BrandLogo size={17} /> {branding?.dashboardPreviewBrandName || appName}</strong><b>▦ Dashboard</b><span>▧ Patients</span><span>◷ Appointments</span><span>♧ Staff</span><span>▤ Reports</span></aside>
              <div className="landing-dashboard-main"><header><strong>{localGreeting}, Admin 👋</strong><small>All branches ▾</small></header>
                <div className="landing-dashboard-stats"><div><small>Total Patients</small><strong>2,840</strong></div><div><small>Appointments</small><strong>126</strong></div><div><small>Today's Billing</small><strong>₹46,600</strong></div></div>
                <div className="landing-dashboard-panels"><div className="landing-chart-card"><strong>Appointments Overview</strong><div className="landing-chart-bars"><i/><i/><i/><i/><i/><i/><i/></div><div className="landing-chart-line"/></div><div className="landing-queue-card"><strong>Today's Queue</strong><span>● New appointments</span><span>● In consultation</span><span>● Reports ready</span></div></div>
              </div>
            </div>
            <div className="landing-dashboard-phone"><strong><BrandLogo size={14} /> {branding?.dashboardPreviewBrandName || appName}</strong><b>Today's Queue</b><span>Appointments</span><span>Patient records</span><span>Billing</span></div>
          </div>
        </div>
        </section>
      ) : null}


      {/* CLINICAL WORKFLOW STEPPER STRIP */}
      {isHome && <section className="landing-strip-container" id="workflow-section" aria-label="Clinical Workflow Steps">
        <div className="landing-strip">
          {flow.map((item, idx) => (
            <div
              className="landing-step"
              id={
                item.step === "02" ? "workflow-appointments"
                  : item.step === "04" ? "workflow-consultations"
                    : item.step === "05" ? "workflow-laboratory"
                      : item.step === "06" ? "workflow-pharmacy"
                        : item.step === "07" ? "workflow-billing"
                          : undefined
              }
              key={item.step}
            >
              <div className="landing-step-header">
                <span className="landing-step-tag">Step {item.step}</span>
                {idx < flow.length - 1 ? (
                  <span className="landing-step-flow-cue" aria-hidden="true">
                    {idx === 3 ? "Row 2" : "Next"} <ArrowRight size={13} />
                  </span>
                ) : (
                  <span className="landing-step-flow-cue is-final" aria-hidden="true">
                    Complete <CheckCircle2 size={13} />
                  </span>
                )}
              </div>
              <strong className="landing-step-title">{item.title}</strong>
              <p className="landing-step-desc">{item.desc}</p>
              <div className="landing-step-foot">
                <span className="landing-step-stage">{item.stage}</span>
              </div>
            </div>
          ))}
        </div>
        <p className="landing-strip-note">
          Care workflow connects intake through visit records; outpatient (OP), laboratory, and pharmacy billing may occur per stage or at checkout.
        </p>
      </section>}

      {/* CORE CLINICAL MODULES SECTION */}
      {showModules && <section className="landing-section" id="modules-section">
        <div className="landing-section-head">
          <div className="landing-section-badge">
            <Activity size={15} />
            <span>{branding?.rolesSectionHeading || "APPLICATION MODULES"}</span>
          </div>
          <h2>{branding?.modulesSectionHeading || "A Workspace for Each Role"}</h2>
          <p className="landing-section-subhead">
            {branding?.modulesSectionDescription ||
              "Follow the work handled by each role. Available screens and actions depend on account permissions and setup."}
          </p>
          {branding?.rolesSectionDescription ? (
            <p className="landing-section-subhead" style={{ marginTop: 6, fontSize: 13.5, opacity: 0.85 }}>
              {branding.rolesSectionDescription}
            </p>
          ) : null}
        </div>

        <div className="landing-module-grid">
          {modules.map(({ icon: Icon, title, badge, text }) => (
            <article className="landing-module-card" key={title}>
              <div className="landing-card-top">
                <span className="landing-card-icon">
                  <Icon size={22} />
                </span>
                <span className="landing-card-badge">{badge}</span>
              </div>
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
      </section>}

      {/* ADMINISTRATION AND RECORDS OVERVIEW */}
      {showReports && <section className="landing-insight" id="reports-section">
        <div className="landing-insight-content">
          <div className="landing-insight-badge">
            <Building2 size={16} />
            <span>{branding?.appTagline || "CARE MANAGEMENT"}</span>
          </div>
          <h2>{branding?.featuresSectionHeading || "Keep Operations in View"}</h2>
          <p>
            {branding?.featuresSectionDescription ||
              "Administrators manage branches and staff, review patient appointments, and use billing and revenue reports to follow daily operations."}
          </p>
          <div className="landing-insight-stats">
            <div className="insight-stat">
              <CheckCircle2 size={18} className="insight-check" />
              <span>Role-based access for care teams and patients</span>
            </div>
            <div className="insight-stat">
              <CheckCircle2 size={18} className="insight-check" />
              <span>Audit logs for recorded account and application activity</span>
            </div>
          </div>
        </div>

        <div className="landing-insight-grid">
          <div className="landing-insight-pill">
            <CalendarCheck size={22} />
            <div>
              <strong>Appointment Calendars</strong>
              <small>Doctor schedules, available slots, and visit queues</small>
            </div>
          </div>
          <div className="landing-insight-pill">
            <Activity size={22} />
            <div>
              <strong>Patient History</strong>
              <small>Previous visits, vitals, and medical records</small>
            </div>
          </div>
          <div className="landing-insight-pill">
            <CreditCard size={22} />
            <div>
              <strong>Outpatient (OP), Lab, and Pharmacy Bills</strong>
              <small>Saved invoices, payment status, and revenue reports</small>
            </div>
          </div>
          <div className="landing-insight-pill">
            <FileText size={22} />
            <div>
              <strong>Patient Documents</strong>
              <small>Available prescriptions, lab reports, and visit records</small>
            </div>
          </div>
        </div>
      </section>}

      {/* CONTACT PAGE CONTENT */}
      {showContact && (
        <>
          <section
            className="landing-section landing-contact-section"
            id="contact-page"
            aria-labelledby="contact-page-heading"
          >
            <div className="landing-section-head">
              <div className="landing-section-badge">
                <Mail size={15} aria-hidden="true" />
                <span>CONTACT &amp; SUPPORT</span>
              </div>
              <h1 id="contact-page-heading" className="landing-contact-title">
                Contact {appName}
              </h1>
              <p className="landing-section-subhead">
                Reach the {branding?.appFullName || appName} support team for clinic onboarding, platform configuration, and portal assistance.
              </p>
            </div>

            {hasContactInfo ? (
              <div className="landing-contact-grid">
                {supportEmail ? (
                  <article className="landing-module-card landing-contact-card">
                    <div className="landing-card-top">
                      <span className="landing-card-icon">
                        <Mail size={22} aria-hidden="true" />
                      </span>
                      <span className="landing-card-badge">Email</span>
                    </div>
                    <h2>Support Email</h2>
                    <div className="landing-contact-value-wrap">
                      {emailHref ? (
                        <a className="landing-contact-value" href={emailHref}>
                          {supportEmail}
                        </a>
                      ) : (
                        <span className="landing-contact-value">{supportEmail}</span>
                      )}
                    </div>
                    <p>Send support requests, onboarding questions, and account inquiries.</p>
                  </article>
                ) : null}

                {supportPhone ? (
                  <article className="landing-module-card landing-contact-card">
                    <div className="landing-card-top">
                      <span className="landing-card-icon">
                        <Phone size={22} aria-hidden="true" />
                      </span>
                      <span className="landing-card-badge">Phone</span>
                    </div>
                    <h2>Support Phone</h2>
                    <div className="landing-contact-value-wrap">
                      {phoneHref ? (
                        <a className="landing-contact-value" href={`tel:${phoneHref}`}>
                          {supportPhone}
                        </a>
                      ) : (
                        <span className="landing-contact-value">{supportPhone}</span>
                      )}
                    </div>
                    <p>Connect directly with the {appName} support desk by telephone.</p>
                  </article>
                ) : null}

                {officeAddress ? (
                  <article className="landing-module-card landing-contact-card">
                    <div className="landing-card-top">
                      <span className="landing-card-icon">
                        <MapPin size={22} aria-hidden="true" />
                      </span>
                      <span className="landing-card-badge">Location</span>
                    </div>
                    <h2>Office Address</h2>
                    <div className="landing-contact-value-wrap">
                      <address className="landing-contact-value">{officeAddress}</address>
                    </div>
                    <p>Official office location configured for {appName}.</p>
                  </article>
                ) : null}
              </div>
            ) : (
              <div className="landing-contact-empty" role="status">
                <h2>{isBrandingLoaded ? "Contact Channels" : "Loading Contact Details"}</h2>
                <p>
                  {isBrandingLoaded
                    ? `Public contact details have not been published in ${appName} system settings yet. Use the portal links below to register a clinic or sign in.`
                    : `Loading published contact details for ${appName}...`}
                </p>
              </div>
            )}
          </section>

          <section
            className="landing-insight landing-contact-assistance"
            aria-labelledby="contact-assistance-heading"
          >
            <div className="landing-insight-content">
              <div className="landing-insight-badge">
                <Building2 size={16} aria-hidden="true" />
                <span>{branding?.appTagline || "CARE MANAGEMENT"}</span>
              </div>
              <h2 id="contact-assistance-heading">Direct Portal &amp; Clinic Assistance</h2>
              <p>
                Choose the workspace you need to register your clinic, review subscription plans,
                or sign in to staff and patient portals on {appName}.
              </p>
              <div className="landing-insight-stats">
                <div className="insight-stat">
                  <CheckCircle2 size={18} className="insight-check" aria-hidden="true" />
                  <span>Guided clinic registration and subscription onboarding</span>
                </div>
                <div className="insight-stat">
                  <CheckCircle2 size={18} className="insight-check" aria-hidden="true" />
                  <span>Role-based portal access for care teams and patients</span>
                </div>
              </div>
            </div>

            <div className="landing-insight-grid">
              <Link to="/register/clinic-owner" className="landing-insight-pill landing-contact-action-card">
                <Building2 size={22} aria-hidden="true" />
                <div>
                  <strong>Clinic Registration</strong>
                  <small>Create an administrator account and set up your clinic</small>
                </div>
              </Link>
              <Link to="/login" className="landing-insight-pill landing-contact-action-card">
                <ShieldCheck size={22} aria-hidden="true" />
                <div>
                  <strong>Staff Portal</strong>
                  <small>Sign in for admins, doctors, nurses, lab, and pharmacy</small>
                </div>
              </Link>
              <Link to="/login/patient" className="landing-insight-pill landing-contact-action-card">
                <UserCheck size={22} aria-hidden="true" />
                <div>
                  <strong>Patient Access</strong>
                  <small>Access appointments, prescriptions, lab reports, and bills</small>
                </div>
              </Link>
              <Link to="/plans" className="landing-insight-pill landing-contact-action-card">
                <CreditCard size={22} aria-hidden="true" />
                <div>
                  <strong>Pricing &amp; Plans</strong>
                  <small>Compare subscription tiers and clinical module options</small>
                </div>
              </Link>
            </div>
          </section>
        </>
      )}
      </div>

      {/* REFINED SYSTEM FOOTER */}
      <footer className="landing-footer" id="contact-section">
        <div className="landing-footer-inner">
          <div className="landing-footer-grid">
            <div className="landing-footer-brand">
              <span className="landing-brand-mark-small">
                <BrandLogo size={18} />
              </span>
              <div className="landing-footer-brand-copy">
                <strong className="landing-footer-name">Pulseleef</strong>
                <span className="landing-footer-product">Clinical Management System</span>
                <strong className="landing-footer-tagline">Smarter Healthcare. Better Connected.</strong>
                <span className="landing-footer-desc">
                  Bringing healthcare teams, clinical workflows, and patient services together on one platform.
                </span>
              </div>
            </div>

            <nav className="landing-footer-column" aria-label="Explore modules">
              <h2>Explore Modules</h2>
              {footerTopicItems.length > 0 ? (
                <ul className="landing-footer-list">
                  {footerTopicItems.map((topic) => {
                    const normalizedTopic = normalizeFooterTopic(topic);
                    const target = moduleFooterTargets[normalizedTopic] || "/modules";
                    const label = moduleFooterLabels[normalizedTopic] || topic;
                    return (
                      <li key={topic}>
                        <Link to={target}>{label}</Link>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <Link className="landing-footer-single-link" to="/modules">{footerHeadingText}</Link>
              )}
            </nav>

            <nav className="landing-footer-column" aria-label="Portal access">
              <h2>Portal Access</h2>
              <ul className="landing-footer-list">
                <li><Link to="/login">Staff Portal</Link></li>
                <li><Link to="/login/patient">Patient Access</Link></li>
                <li><Link to="/register/clinic-owner">Register</Link></li>
                <li><Link to="/plans">View Plans</Link></li>
              </ul>
            </nav>

            {hasContactInfo ? (
              <section className="landing-footer-column landing-footer-contact" aria-labelledby="footer-contact-heading">
                <h2 id="footer-contact-heading">Contact Us</h2>
                <div className="landing-footer-contact-list">
                  {supportEmail ? (
                    <div>
                      <span>Support Email</span>
                      {emailHref ? (
                        <a href={emailHref}>{supportEmail}</a>
                      ) : (
                        <span>{supportEmail}</span>
                      )}
                    </div>
                  ) : null}
                  {supportPhone ? (
                    <div>
                      <span>Support Phone</span>
                      {phoneHref ? (
                        <a href={`tel:${phoneHref}`}>{supportPhone}</a>
                      ) : (
                        <span>{supportPhone}</span>
                      )}
                    </div>
                  ) : null}
                  {officeAddress ? (
                    <div>
                      <span>Office Address</span>
                      <address>{officeAddress}</address>
                    </div>
                  ) : null}
                </div>
              </section>
            ) : null}
          </div>

          <div className="landing-footer-bottom">
            <small>
              {branding?.copyrightText || `© ${new Date().getFullYear()} ${appName}. All rights reserved.`}
            </small>
            <nav aria-label="Legal links">
              <Link to="/terms-and-conditions">Terms &amp; Conditions</Link>
              <Link to="/privacy-policy">Privacy Policy</Link>
            </nav>
          </div>
        </div>
      </footer>
    </main>
  );
}

export default LandingPage;
