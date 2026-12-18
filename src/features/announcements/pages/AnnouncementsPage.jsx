import { useEffect, useMemo, useRef, useState } from "react";
import AnnouncementCard from "../components/AnnouncementCard";
import AnnouncementFilterPopover from "../components/AnnouncementFilterPopover";
import AnnouncementFormModal from "../components/AnnouncementFormModal";
import {
  ConfirmPublishModal,
  DeleteConfirmModal,
  SuccessModal,
} from "../components/AnnouncementDialogs";
import { FilterLinesIcon, PlusIcon } from "../components/announcementIcons";
import {
  filterAnnouncements,
  MOCK_ANNOUNCEMENTS,
} from "../services/mockAnnouncementsData";
import "../styles/announcements.css";

const INITIAL_FILTERS = {
  startDate: "2026-11-01",
  endDate: "2026-11-06",
};
const EMPTY_FILTERS = { startDate: "", endDate: "" };

function todayIso() {
  return new Date().toLocaleDateString("en-CA"); // yyyy-mm-dd in the user's timezone
}

/** `canManage` (HR Manager): shows the Create button and edit / delete icons on each announcement. */
export default function AnnouncementsPage({ canManage = false }) {
  const [items, setItems] = useState(MOCK_ANNOUNCEMENTS);
  // dialog: null | { type: "form" | "confirm" | "success" | "delete", ... }
  const [dialog, setDialog] = useState(null);
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [draftFilters, setDraftFilters] = useState(INITIAL_FILTERS);
  const [filterOpen, setFilterOpen] = useState(false);
  const filterContainerRef = useRef(null);

  const announcements = useMemo(
    () => filterAnnouncements(items, filters),
    [items, filters],
  );

  useEffect(() => {
    if (!filterOpen) return undefined;

    function closeOnOutsideClick(event) {
      if (!filterContainerRef.current?.contains(event.target)) {
        setFilterOpen(false);
      }
    }

    document.addEventListener("mousedown", closeOnOutsideClick);
    return () => document.removeEventListener("mousedown", closeOnOutsideClick);
  }, [filterOpen]);

  function toggleFilter() {
    if (!filterOpen) setDraftFilters(filters);
    setFilterOpen((open) => !open);
  }

  function updateDraftFilter(key, value) {
    setDraftFilters((current) => ({ ...current, [key]: value }));
  }

  function clearFilters() {
    setDraftFilters(EMPTY_FILTERS);
    setFilters(EMPTY_FILTERS);
  }

  function applyFilters() {
    setFilters(draftFilters);
    setFilterOpen(false);
  }

  const closeDialog = () => setDialog(null);

  function submitForm(values) {
    setDialog((current) => ({ ...current, type: "confirm", values }));
  }

  function confirmSave() {
    const { editing, values } = dialog;
    if (editing) {
      setItems((list) =>
        list.map((item) =>
          item.id === editing.id
            ? { ...item, title: values.title, descriptionHtml: values.descriptionHtml }
            : item,
        ),
      );
    } else {
      setItems((list) => [
        {
          id: `announcement-${Date.now()}`,
          author: "HR Team",
          department: "Human Resources",
          date: todayIso(),
          title: values.title,
          descriptionHtml: values.descriptionHtml,
        },
        ...list,
      ]);
      // A date filter would otherwise hide the announcement that was just published.
      setFilters(EMPTY_FILTERS);
      setDraftFilters(EMPTY_FILTERS);
    }
    setDialog({ type: "success", edited: Boolean(editing) });
  }

  function confirmDelete() {
    setItems((list) => list.filter((item) => item.id !== dialog.announcement.id));
    setDialog(null);
  }

  return (
    <div className="announcements-page">
      <div className="announcements-page__heading">
        <div>
          <h1>Announcements</h1>
          <p>Stay updated with the latest company news and notices.</p>
        </div>
        <div className="announcements-page__actions">
          {canManage && (
            <button
              className="announcements-page__create"
              type="button"
              onClick={() => setDialog({ type: "form", editing: null })}
            >
              <PlusIcon width={18} height={18} /> Create Announcement
            </button>
          )}
          <div className="announcements-page__filter" ref={filterContainerRef}>
            <button
              className="announcements-page__filter-button"
              type="button"
              aria-label="Filter announcements"
              aria-expanded={filterOpen}
              aria-haspopup="dialog"
              onClick={toggleFilter}
            >
              <FilterLinesIcon width={22} height={22} />
            </button>
            {filterOpen && (
              <AnnouncementFilterPopover
                filters={draftFilters}
                onChange={updateDraftFilter}
                onClear={clearFilters}
                onApply={applyFilters}
                onClose={() => setFilterOpen(false)}
              />
            )}
          </div>
        </div>
      </div>

      <section
        className="announcements-list"
        aria-label="Company announcements"
        aria-live="polite"
      >
        {announcements.length > 0 ? (
          announcements.map((announcement) => (
            <AnnouncementCard
              key={announcement.id}
              announcement={announcement}
              onEdit={
                canManage
                  ? (item) => setDialog({ type: "form", editing: item })
                  : undefined
              }
              onDelete={
                canManage
                  ? (item) => setDialog({ type: "delete", announcement: item })
                  : undefined
              }
            />
          ))
        ) : (
          <p className="announcements-list__empty">
            No announcements found for the selected dates.
          </p>
        )}
      </section>

      {dialog?.type === "form" && (
        <AnnouncementFormModal
          announcement={dialog.editing}
          draft={dialog.values}
          onSubmit={submitForm}
          onClose={closeDialog}
        />
      )}
      {dialog?.type === "confirm" && (
        <ConfirmPublishModal
          title={dialog.editing ? "Confirm Update" : "Confirm Publication"}
          confirmLabel={dialog.editing ? "Update" : "Publish"}
          onConfirm={confirmSave}
          onCancel={() => setDialog({ type: "form", editing: dialog.editing, values: dialog.values })}
        />
      )}
      {dialog?.type === "success" && (
        <SuccessModal
          title={dialog.edited ? "Announcement Updated" : "Announcement Published"}
          message={
            dialog.edited
              ? "Your changes have been saved."
              : "Your announcement has been submitted."
          }
          onClose={closeDialog}
        />
      )}
      {dialog?.type === "delete" && (
        <DeleteConfirmModal
          announcement={dialog.announcement}
          onConfirm={confirmDelete}
          onCancel={closeDialog}
        />
      )}
    </div>
  );
}
