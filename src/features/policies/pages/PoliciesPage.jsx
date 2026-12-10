import { useMemo, useState } from "react";
import { ArrowLeftIcon } from "@/assets/icons";
import PolicyCard from "../components/PolicyCard";
import PolicyDetailsModal from "../components/PolicyDetailsModal";
import { MOCK_POLICIES } from "../services/mockPolicyData";
import { filterPolicies, paginatePolicies } from "../services/policyListUtils";
import "../styles/policies.css";

const POLICIES_PER_PAGE = 10;

export default function PoliciesPage({ onBack }) {
  const [selectedPolicy, setSelectedPolicy] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const filteredPolicies = useMemo(
    () => filterPolicies(MOCK_POLICIES, searchTerm),
    [searchTerm],
  );
  const totalPages = Math.max(
    1,
    Math.ceil(filteredPolicies.length / POLICIES_PER_PAGE),
  );
  const visiblePolicies = useMemo(
    () => paginatePolicies(filteredPolicies, currentPage, POLICIES_PER_PAGE),
    [currentPage, filteredPolicies],
  );
  const firstVisiblePolicy =
    filteredPolicies.length === 0
      ? 0
      : (currentPage - 1) * POLICIES_PER_PAGE + 1;
  const lastVisiblePolicy = Math.min(
    currentPage * POLICIES_PER_PAGE,
    filteredPolicies.length,
  );

  return (
    <div className="policies-page">
      <header className="policies-page__header">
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
      </header>

      <section className="policies-list" aria-label="Company policies">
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
              placeholder="Search policies"
              value={searchTerm}
              onChange={(event) => {
                setSearchTerm(event.target.value);
                setCurrentPage(1);
              }}
            />
          </label>
        </div>

        {visiblePolicies.length > 0 ? (
          <div className="policies-list__grid">
            {visiblePolicies.map((policy) => (
              <PolicyCard
                key={policy.id}
                policy={policy}
                onView={() => setSelectedPolicy(policy)}
              />
            ))}
          </div>
        ) : (
          <p className="policies-list__empty">No policies match your search.</p>
        )}

        <footer className="policies-list__footer">
          <p className="policies-list__summary">
            Showing {firstVisiblePolicy} - {lastVisiblePolicy} of{" "}
            {filteredPolicies.length} policies
          </p>
          {totalPages > 1 && (
            <nav className="policies-pagination" aria-label="Policy pagination">
              <button
                type="button"
                onClick={() => setCurrentPage((page) => page - 1)}
                disabled={currentPage === 1}
              >
                Previous
              </button>
              <span>
                Page {currentPage} of {totalPages}
              </span>
              <button
                type="button"
                onClick={() => setCurrentPage((page) => page + 1)}
                disabled={currentPage === totalPages}
              >
                Next
              </button>
            </nav>
          )}
        </footer>
      </section>

      {selectedPolicy && (
        <PolicyDetailsModal
          policy={selectedPolicy}
          onClose={() => setSelectedPolicy(null)}
        />
      )}
    </div>
  );
}
