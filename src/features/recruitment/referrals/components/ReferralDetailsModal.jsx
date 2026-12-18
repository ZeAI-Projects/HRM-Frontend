import { buildPdfBlob } from "@/features/performance/utils/appraisalPdf";
import Modal from "../../ijp/components/Modal";
import { formatDate } from "../../ijp/utils/formatters";

function buildReferralResumeBlob(referral, job) {
  if (referral.resumeFile instanceof Blob && referral.resumeFile.size > 0) {
    return referral.resumeFile;
  }
  const fileName = referral.resumeName || "candidate-resume.pdf";
  const candidateName = referral.candidateName || "Candidate";
  const roleLabel = job?.title
    ? `${job.title}${job.role ? ` - ${job.role}` : ""}`
    : "Open Position";
  const infoLines = [
    `Name: ${candidateName}`,
    `Email: ${referral.candidateEmail || "-"}`,
    `Phone: ${referral.phone || "-"}`,
    `Referred Role: ${roleLabel}`,
    `Experience Level: ${job?.experience || "2-4 Years"}`,
    `Location: ${job?.location || "Chennai"}`,
    `Relationship: ${referral.relationship || "-"}`,
  ];
  const experienceLines = [
    referral.recommendationReason ||
      "Experienced professional with strong delivery and cross-functional collaboration.",
    "Highlights: Agile delivery, stakeholder communication, and quality ownership.",
    `Referral Status: ${referral.status || "Submitted"} (Submitted ${referral.submittedAt || "-"})`,
  ];

  if (!fileName.toLowerCase().endsWith(".pdf")) {
    return new Blob([[...infoLines, "", ...experienceLines].join("\n")], {
      type: "application/octet-stream",
    });
  }

  return buildPdfBlob([
    { text: "ZEKA HRM", x: 56, y: 760, font: "F2", size: 20 },
    { text: "Candidate Resume (Mock Data)", x: 56, y: 736, font: "F1", size: 12 },
    { text: "Candidate Profile", x: 56, y: 688, font: "F2", size: 13 },
    ...infoLines.map((text, index) => ({
      text,
      x: 56,
      y: 666 - index * 20,
      font: "F1",
      size: 11,
    })),
    { text: "Experience & Recommendation", x: 56, y: 506, font: "F2", size: 13 },
    ...experienceLines.map((text, index) => ({
      text,
      x: 56,
      y: 484 - index * 20,
      font: "F1",
      size: 10,
    })),
  ]);
}

export default function ReferralDetailsModal({ referral, job, onClose }) {
  const onDownloadResume = () => {
    if (!referral.resumeName || typeof URL.createObjectURL !== "function") {
      return;
    }
    const blob = buildReferralResumeBlob(referral, job);
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = referral.resumeName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <Modal
      title="Referral details"
      subtitle={`My Referral${referral.submittedAt ? ` · Submitted ${formatDate(referral.submittedAt)}` : ""}`}
      onClose={onClose}
      width={920}
    >
      <div className="ijp-summary ijp-summary--stack">
        <span className="ijp-label ijp-label--caps">Referred role</span>
        <p className="ijp-summary__line">
          {job
            ? [
                job.title,
                job.role,
                job.experience,
                job.location,
                job.employmentType,
              ]
                .filter(Boolean)
                .join(" · ")
            : "Role no longer available"}
        </p>
      </div>
      <section className="ijp-section">
        <h3>Candidate information</h3>
        <dl className="ijp-dl">
          <div>
            <dt>Candidate</dt>
            <dd>{referral.candidateName}</dd>
          </div>
          <div>
            <dt>Email</dt>
            <dd>{referral.candidateEmail}</dd>
          </div>
          <div>
            <dt>Phone</dt>
            <dd>{referral.phone}</dd>
          </div>
          <div>
            <dt>Relationship</dt>
            <dd>{referral.relationship}</dd>
          </div>
        </dl>
      </section>
      <section className="ijp-section">
        <h3>Submitted referral</h3>
        <div className="ijp-answer">
          <span className="ijp-label ijp-label--caps">
            Why are you a good fit?
          </span>
          <p className="ijp-text">{referral.recommendationReason || "—"}</p>
          {referral.resumeName && (
            <button
              type="button"
              className="ijp-link-btn"
              onClick={onDownloadResume}
            >
              Resume: {referral.resumeName}
            </button>
          )}
        </div>
      </section>
      <div className="ijp-next">
        <span className="ijp-label ijp-label--caps">Next step</span>
        <p>
          {referral.lastUpdated ?? referral.submittedAt} ·{" "}
          {referral.updateNote ?? `Status: ${referral.status}`}
        </p>
      </div>
    </Modal>
  );
}
