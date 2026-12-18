import { useMemo, useState } from "react";
import { ArrowLeftIcon, PlusIcon } from "@/assets/icons";
import Pagination from "../../recruitment/ijp/components/Pagination";
import PolicyCard from "../components/PolicyCard";
import PolicyDeleteDialog from "@/features/hrManager/policies/components/PolicyDeleteDialog";
import PolicyDetailsModal from "../components/PolicyDetailsModal";
import PolicyFormPage from "@/features/hrManager/policies/components/PolicyFormPage";
import { MOCK_POLICIES } from "../services/mockPolicyData";
import { filterPolicies, paginatePolicies } from "../services/policyListUtils";
import "../../recruitment/ijp/styles/ijp.css";
import "../styles/policies.css";

const POLICIES_PER_PAGE = 6;

export default function PoliciesPage({ onBack, canManage = false }) {
  const [policies, setPolicies] = useState(MOCK_POLICIES);
  const [selectedPolicy, setSelectedPolicy] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [form, setForm] = useState(null);
  const [policyToDelete, setPolicyToDelete] = useState(null);
  const [notice, setNotice] = useState("");

  const filteredPolicies = useMemo(
    () => filterPolicies(policies, searchTerm),
    [policies, searchTerm],
  );
  const totalPages = Math.max(
    1,
    Math.ceil(filteredPolicies.length / POLICIES_PER_PAGE),
  );
  const page = Math.min(currentPage, totalPages);
  const visiblePolicies = useMemo(
    () => paginatePolicies(filteredPolicies, page, POLICIES_PER_PAGE),
    [page, filteredPolicies],
  );

  function savePolicy(saved) {
    const exists = policies.some((policy) => policy.id === saved.id);
    setPolicies((current) =>
      exists
        ? current.map((policy) => (policy.id === saved.id ? saved : policy))
        : [saved, ...current],
    );
    if (!exists) {
      setSearchTerm("");
      setCurrentPage(1);
    }
    setNotice(
      exists
        ? `Policy "${saved.title}" was updated.`
        : `Policy "${saved.title}" was published.`,
    );
    setForm(null);
  }

  function confirmDelete() {
    const removed = policyToDelete;
    setPolicies((current) =>
      current.filter((policy) => policy.id !== removed.id),
    );
    setNotice(`Policy "${removed.title}" was deleted.`);
    setPolicyToDelete(null);
  }

  if (canManage && form) {
    return (
      <PolicyFormPage
        policy={form.policy}
        policies={policies}
        onBack={() => setForm(null)}
        onSave={savePolicy}
      />
    );
  }

  const toolbar = (
    <div className="policies-list__toolbar">
      <label className="policies-search">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle
            cx="10.8"
            cy="10.8"
            r="6.8"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          />
          <path
            d="m16 16 4.2 4.2"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
        <input
          type="search"
          aria-label="Search policies"
          placeholder="Search by Policy title or description"
          value={searchTerm}
          onChange={(event) => {
            setSearchTerm(event.target.value);
            setCurrentPage(1);
          }}
        />
      </label>
      {canManage && (
        <button
          type="button"
          className="policies-add-btn"
          onClick={() => {
            setNotice("");
            setForm({});
          }}
        >
          <PlusIcon aria-hidden="true" /> Add Policy
        </button>
      )}
    </div>
  );

  return (
    <div className="policies-page">
      <header
        className={`policies-page__header${canManage ? " policies-page__header--manage" : ""}`}
      >
        <button
          className="policies-page__back"
          type="button"
          onClick={onBack || (() => window.history.back())}
          aria-label="Go back"
        >
          <ArrowLeftIcon />
        </button>
        <div>
          <h1>Policies</h1>
          <p>View company policies and related documents.</p>
        </div>
        {canManage && toolbar}
      </header>

      {!canManage && toolbar}

      {notice && (
        <p className="policies-notice" role="status">
          <span>{notice}</span>
          <button
            type="button"
            aria-label="Dismiss message"
            onClick={() => setNotice("")}
          >
            &times;
          </button>
        </p>
      )}

      <section className="policies-list" aria-label="Company policies">
        {visiblePolicies.length > 0 ? (
          <div className="policies-list__grid">
            {visiblePolicies.map((policy) => (
              <PolicyCard
                key={policy.id}
                policy={policy}
                canManage={canManage}
                onView={() => setSelectedPolicy(policy)}
                onEdit={() => {
                  setNotice("");
                  setForm({ policy });
                }}
                onDelete={() => setPolicyToDelete(policy)}
              />
            ))}
          </div>
        ) : (
          <p className="policies-list__empty">
            {searchTerm
              ? "No policies match your search."
              : "No policies have been added yet."}
          </p>
        )}

        <footer className="policies-list__footer">
          <Pagination
            page={page}
            totalPages={totalPages}
            total={filteredPolicies.length}
            pageSize={POLICIES_PER_PAGE}
            label="policies"
            onChange={setCurrentPage}
          />
        </footer>
      </section>

      {selectedPolicy && (
        <PolicyDetailsModal
          policy={selectedPolicy}
          canManage={canManage}
          onEdit={() => {
            const policy = selectedPolicy;
            setSelectedPolicy(null);
            setNotice("");
            setForm({ policy });
          }}
          onClose={() => setSelectedPolicy(null)}
        />
      )}

      {policyToDelete && (
        <PolicyDeleteDialog
          policy={policyToDelete}
          onCancel={() => setPolicyToDelete(null)}
          onConfirm={confirmDelete}
        />
      )}
    </div>
  );
}
