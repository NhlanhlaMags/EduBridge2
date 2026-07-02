import sgMail from "@sendgrid/mail";
import { AbsenceRecord } from "../types";

// Lazy-initialized SendGrid client helper
let isInitialized = false;

function initSendGrid() {
  if (isInitialized) return true;
  
  const apiKey = process.env.SENDGRID_API_KEY;
  if (!apiKey || apiKey.trim() === "" || apiKey === "YOUR_SENDGRID_API_KEY") {
    console.warn("SENDGRID_API_KEY is not configured or is a placeholder. SendGrid notifications will operate in high-fidelity mock mode.");
    return false;
  }

  try {
    sgMail.setApiKey(apiKey);
    isInitialized = true;
    console.log("SendGrid mail service initialized successfully.");
    return true;
  } catch (error) {
    console.error("Failed to initialize SendGrid mail client:", error);
    return false;
  }
}

/**
 * Sends an email notification to the parent confirming receipt of their child's absence,
 * providing the home-language translation, formal school record details, risk level, 
 * and return-to-school homework catch-up pack.
 */
export async function sendParentAbsenceNotification(record: AbsenceRecord): Promise<{ success: boolean; mocked: boolean; message: string }> {
  const hasClient = initSendGrid();
  
  const fromEmail = process.env.SENDGRID_FROM_EMAIL || "noreply@edubridge.co.za";
  const toEmail = record.parentEmail;
  const studentName = record.studentName;
  
  const subject = `[EduBridge] Absence Confirmation & Catch-Up Pack for ${studentName}`;

  // Build HTML email template
  const isNeedsFollowUp = record.followUpStatus === "Needs Follow-Up";
  const riskColor = 
    record.riskLevel === "Critical" ? "#dc2626" : 
    record.riskLevel === "High" ? "#f59e0b" : 
    record.riskLevel === "Medium" ? "#eab308" : "#10b981";

  const meetingSection = isNeedsFollowUp ? `
    <div style="background-color: #fef2f2; border: 1px solid #fca5a5; padding: 15px; margin-bottom: 25px;">
      <h3 style="margin-top: 0; color: #991b1b; font-family: sans-serif; font-size: 14px; text-transform: uppercase; letter-spacing: 1px;">⚠️ Urgent School Consultation Meeting Requested</h3>
      <p style="font-family: serif; font-size: 14px; line-height: 1.5; color: #1f2937;">
        Because ${studentName} has missed ${record.absenceCount} days of school this term, we need to schedule a formal catch-up consultation.
      </p>
      <p style="font-family: serif; font-size: 14px; line-height: 1.5; color: #374151; font-weight: bold; margin-bottom: 5px;">
        Proposed timeslots at the school:
      </p>
      <ul style="margin: 0; padding-left: 20px; font-family: monospace; font-size: 13px; color: #111827;">
        ${(record.suggestedSlots || ["Monday at 08:30", "Wednesday at 11:00", "Friday at 14:00"]).map(slot => `<li style="margin-bottom: 4px;"><strong>${slot}</strong></li>`).join("")}
      </ul>
      <p style="font-family: serif; font-size: 13px; font-italic: true; color: #4b5563; margin-top: 10px;">
        Please reply directly to this email or call the office to confirm which slot suits you.
      </p>
    </div>
  ` : "";

  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>${subject}</title>
    </head>
    <body style="font-family: Arial, sans-serif; background-color: #f6f9fc; padding: 20px; margin: 0; -webkit-font-smoothing: antialiased;">
      <table border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border: 1px solid #1a1a1a; box-shadow: 4px 4px 0px 0px #1a1a1a;">
        <!-- Header -->
        <tr>
          <td style="background-color: #1a1a1a; padding: 30px; text-align: center; color: #ffffff;">
            <h1 style="margin: 0; font-size: 24px; font-family: sans-serif; font-weight: bold; letter-spacing: 2px;">EDUBRIDGE</h1>
            <p style="margin: 5px 0 0 0; font-size: 12px; font-family: monospace; text-transform: uppercase; color: #f59e0b; letter-spacing: 1px;">Smart Learner Attendance & Catch-up System</p>
          </td>
        </tr>
        
        <!-- Content Area -->
        <tr>
          <td style="padding: 30px;">
            <!-- Home Language Response -->
            <div style="background-color: #faf9f6; border-left: 4px solid #1a1a1a; padding: 20px; margin-bottom: 25px;">
              <h2 style="margin-top: 0; font-size: 16px; font-family: sans-serif; color: #111827;">Personalized Update (${record.detectedLanguage})</h2>
              <p style="font-family: Georgia, serif; font-size: 15px; line-height: 1.6; color: #1f2937; white-space: pre-line; font-style: italic;">
                "${record.parentResponse}"
              </p>
            </div>

            <!-- Risk Badge -->
            <table border="0" cellpadding="0" cellspacing="0" style="margin-bottom: 25px; background-color: #f3f4f6; border: 1px solid #1a1a1a; width: 100%;">
              <tr>
                <td style="padding: 12px 15px; font-family: sans-serif; font-size: 12px; font-weight: bold; text-transform: uppercase; width: 40%; border-right: 1px solid #1a1a1a;">
                  Risk Assessment:
                </td>
                <td style="padding: 12px 15px; font-family: monospace; font-size: 13px; font-weight: bold; color: #ffffff; background-color: ${riskColor}; text-align: center;">
                  ${record.riskLevel.toUpperCase()} RISK (${record.riskScore}/100)
                </td>
              </tr>
              <tr>
                <td style="padding: 12px 15px; font-family: sans-serif; font-size: 12px; border-top: 1px solid #1a1a1a;" colspan="2">
                  <strong>School Actions:</strong> ${record.recommendedAction}
                </td>
              </tr>
            </table>

            <!-- Meeting Slot Drawer -->
            ${meetingSection}

            <!-- Catchup Bulletin -->
            <div style="background-color: #0f172a; color: #e2e8f0; padding: 20px; border: 1px solid #1a1a1a; margin-bottom: 25px;">
              <h3 style="margin-top: 0; color: #38bdf8; font-family: monospace; font-size: 13px; text-transform: uppercase; letter-spacing: 1px; border-b: 1px solid #334155; padding-bottom: 8px;">📚 AI Return-to-School Catch-Up Pack</h3>
              <p style="font-family: monospace; font-size: 12px; line-height: 1.6; white-space: pre-line; margin-bottom: 15px;">
                ${record.catchupSummary}
              </p>
              ${record.missedSubjects && record.missedSubjects.length > 0 ? `
                <div style="margin-top: 15px; border-top: 1px solid #334155; padding-top: 12px;">
                  <span style="font-family: monospace; font-size: 11px; text-transform: uppercase; color: #94a3b8; font-weight: bold;">Missed Subjects: </span>
                  ${record.missedSubjects.map(sub => `<span style="font-family: monospace; font-size: 11px; background-color: #1e293b; color: #38bdf8; padding: 2px 6px; border: 1px solid #334155; margin-right: 5px; display: inline-block;">${sub}</span>`).join("")}
                </div>
              ` : ""}
            </div>

            <!-- Official School Record Details -->
            <div style="border-top: 1px solid #e5e7eb; padding-top: 20px;">
              <h3 style="margin-top: 0; font-size: 13px; font-family: sans-serif; text-transform: uppercase; color: #6b7280; letter-spacing: 1px;">Official Absence Logging Details</h3>
              <table border="0" cellpadding="0" cellspacing="0" width="100%" style="font-size: 13px; font-family: sans-serif; color: #374151; margin-top: 10px;">
                <tr>
                  <td style="padding: 4px 0; font-weight: bold; width: 35%;">Student Name:</td>
                  <td style="padding: 4px 0;">${studentName}</td>
                </tr>
                <tr>
                  <td style="padding: 4px 0; font-weight: bold;">Grade / Standard:</td>
                  <td style="padding: 4px 0;">Grade ${record.grade}</td>
                </tr>
                <tr>
                  <td style="padding: 4px 0; font-weight: bold;">Parent Name:</td>
                  <td style="padding: 4px 0;">${record.parentName}</td>
                </tr>
                <tr>
                  <td style="padding: 4px 0; font-weight: bold;">Logged Reason (EN):</td>
                  <td style="padding: 4px 0; font-style: italic;">"${record.formalNote}"</td>
                </tr>
                <tr>
                  <td style="padding: 4px 0; font-weight: bold;">Classification:</td>
                  <td style="padding: 4px 0;">${record.absenceReason}</td>
                </tr>
                <tr>
                  <td style="padding: 4px 0; font-weight: bold;">Term Absences:</td>
                  <td style="padding: 4px 0;"><strong>${record.absenceCount} days</strong></td>
                </tr>
              </table>
            </div>
          </td>
        </tr>
        
        <!-- Footer -->
        <tr>
          <td style="background-color: #f3f4f6; padding: 20px; text-align: center; border-top: 1px solid #1a1a1a; font-family: monospace; font-size: 10px; color: #6b7280;">
            <p style="margin: 0 0 5px 0;">This email is an automated message from the EduBridge Administration Office.</p>
            <p style="margin: 0;">© 2026 EduBridge South Africa. All Rights Reserved.</p>
          </td>
        </tr>
      </table>
    </body>
    </html>
  `;

  if (!hasClient) {
    console.log(`[MOCK EMAIL SENT TO ${toEmail} FROM ${fromEmail}]`);
    console.log(`Subject: ${subject}`);
    console.log(`Mock Email simulated fully in high-fidelity!`);
    return {
      success: true,
      mocked: true,
      message: `Simulated sending email to ${toEmail} successfully (no SendGrid API Key configured).`
    };
  }

  try {
    const msg = {
      to: toEmail,
      from: fromEmail,
      subject: subject,
      html: htmlContent,
      text: `Dear ${record.parentName},\n\nWe have received the absence submission for ${studentName} (Grade ${record.grade}).\n\nOfficial confirmation:\n"${record.parentResponse}"\n\nCatch-up Pack:\n${record.catchupSummary}\n\nWarm regards,\nEduBridge Attendance Office`
    };

    await sgMail.send(msg);
    console.log(`[SendGrid Email Sent Successfully] Sent to parent ${toEmail}`);
    return {
      success: true,
      mocked: false,
      message: `Email notification sent to ${toEmail} via SendGrid.`
    };
  } catch (error: any) {
    console.error("Error sending email via SendGrid:", error);
    if (error.response && error.response.body) {
      console.error("SendGrid error details:", JSON.stringify(error.response.body));
    }
    // Return mock success so the application does not crash, but indicate the failure in logging
    return {
      success: false,
      mocked: false,
      message: `SendGrid call failed: ${error.message}. Please verify your API Key and Verified Sender settings.`
    };
  }
}
