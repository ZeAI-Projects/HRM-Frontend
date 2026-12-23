function ContactIcon({ kind }) {
  const paths = {
    email: (
      <>
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="m4 7 8 6 8-6" />
      </>
    ),
    phone: (
      <path d="M7.1 3.8 9.5 7.6 7.9 9.4c1.1 2.2 2.8 3.9 5 5l1.8-1.6 3.8 2.4-.7 3.2c-.2.8-1 1.3-1.8 1.2C9.3 18.5 4.5 13.7 3.4 7c-.1-.8.4-1.6 1.2-1.8l2.5-.7Z" />
    ),
    location: (
      <>
        <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
        <circle cx="12" cy="10" r="2.5" />
      </>
    ),
  };

  return (
    <svg
      className="profile-contact-icon"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      {paths[kind]}
    </svg>
  );
}

function ProfileAvatar() {
  return (
    <div
      className="profile-identity__avatar"
      role="img"
      aria-label="Profile photo"
    >
      <svg viewBox="0 0 120 120" aria-hidden="true">
        <circle cx="60" cy="60" r="58" fill="#D9C6FB" />
        <circle cx="60" cy="43" r="19" fill="#7038DF" />
        <path d="M24 99c4-23 17-35 36-35s32 12 36 35H24Z" fill="#7038DF" />
      </svg>
      <span className="profile-identity__camera" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none">
          <path
            d="M4 8.5h3l1.4-2h7.2l1.4 2h3v10H4v-10Z"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <circle
            cx="12"
            cy="13.5"
            r="3"
            stroke="currentColor"
            strokeWidth="1.8"
          />
        </svg>
      </span>
    </div>
  );
}

export default function ProfileIdentityCard({ identity, compact = false }) {
  return (
    <aside
      className={`profile-sidebar ${compact ? "is-compact" : ""}`}
      aria-label="Employee profile summary"
    >
      <section className="profile-identity">
        <ProfileAvatar />
        <h2>{identity.name}</h2>
        <p className="profile-identity__designation">{identity.designation}</p>
        <span
          className={`profile-identity__status${
            identity.statusTone === "pending" ||
            identity.status === "Onboarding Pending"
              ? " is-pending"
              : ""
          }`}
        >
          <i aria-hidden="true" />
          {identity.status}
        </span>

        <div className="profile-identity__details">
          <div className="profile-identity__employee">
            <span>Employee ID</span>
            <strong>{identity.employeeId}</strong>
          </div>
          <div className="profile-identity__contact">
            <span>
              <ContactIcon kind="email" />
              {identity.email}
            </span>
            <span>
              <ContactIcon kind="phone" />
              {identity.phone}
            </span>
            <span>
              <ContactIcon kind="location" />
              {identity.location}
            </span>
          </div>
          <div className="profile-identity__domain">
            <span>Domain</span>
            <strong>{identity.domain}</strong>
          </div>
          <div className="profile-identity__joined">
            <span>Joined ZeKA</span>
            <strong>{identity.joinedDate}</strong>
          </div>
        </div>
      </section>

      <section
        className="profile-glance"
        aria-labelledby="profile-glance-title"
      >
        <h3 id="profile-glance-title">At a glance</h3>
        <div className="profile-glance__grid">
          <span>{identity.domain}</span>
          <span>{identity.location ? identity.location.split(",")[0] : "Yet to be filled"}</span>
          <span>{identity.name}</span>
          <span>{identity.tenure}</span>
        </div>
      </section>

      <section className="profile-completion" aria-label="Profile completion">
        <div className="profile-completion__heading">
          <h3>Profile completion</h3>
          <strong>{identity.completion}%</strong>
        </div>
        <div
          className="profile-completion__track"
          role="progressbar"
          aria-valuenow={identity.completion}
          aria-valuemin="0"
          aria-valuemax="100"
          aria-label="Profile completion"
        >
          <span style={{ width: `${identity.completion}%` }} />
        </div>
        <p>{identity.completionMessage ?? "Your profile is nearly complete."}</p>
      </section>

      <section
        className="profile-employment"
        aria-labelledby="profile-employment-title"
      >
        <h3 id="profile-employment-title">Employment summary</h3>
        <dl>
          <div>
            <dt>Joined ZeKA</dt>
            <dd>{identity.joinedDate}</dd>
          </div>
          <div>
            <dt>Employment Type</dt>
            <dd>{identity.employmentType}</dd>
          </div>
          <div>
            <dt>Reports To</dt>
            <dd>{identity.manager}</dd>
          </div>
        </dl>
      </section>
    </aside>
  );
}
