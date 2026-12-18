import { useEffect, useMemo, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { isDatePickerCalendarTarget } from "@/utils/datePicker";
import { PageBackButton } from "@/components/common/PageBackButton";
import { getDashboardRouteForRole } from "@/features/authentication/roles";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import AnnouncementCard from "../components/AnnouncementCard";
import AnnouncementFilterPopover from "../components/AnnouncementFilterPopover";
import AnnouncementFormModal from "@/features/hrManager/announcements/components/AnnouncementFormModal";
import {
  ConfirmPublishModal,
  DeleteConfirmModal,
  SuccessModal,
} from "@/features/hrManager/announcements/components/AnnouncementDialogs";
import { PlusIcon } from "@/features/hrManager/announcements/components/announcementIcons";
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
  return new Date().toLocaleDateString("en-CA");
}

export default function AnnouncementsPage({ canManage = false }) {
  const { announcementId } = useParams();
  const user = useCurrentUser();
  const dashboardRoute = getDashboardRouteForRole(user?.demoRole);
  const [items, setItems] = useState(MOCK_ANNOUNCEMENTS);
  const [dialog, setDialog] = useState(null);
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [draftFilters, setDraftFilters] = useState(INITIAL_FILTERS);
  const [filterOpen, setFilterOpen] = useState(false);
  const filterContainerRef = useRef(null);

  const announcements = useMemo(
    () => filterAnnouncements(items, filters),
    [items, filters],
  );
  const selectedAnnouncement = announcementId
    ? items.find(({ id }) => id === announcementId)
    : undefined;

  useEffect(() => {
    setFilterOpen(false);
  }, [announcementId]);

  useEffect(() => {
    if (!announcementId || !selectedAnnouncement) return;
    const isVisibleInCurrentFilter = announcements.some(
      ({ id }) => id === announcementId,
    );
    if (!isVisibleInCurrentFilter) {
      setFilters(EMPTY_FILTERS);
      setDraftFilters(EMPTY_FILTERS);
      return;
    }
    const targetCard = document.getElementById(`announcement-${announcementId}`);
    targetCard?.scrollIntoView?.({ behavior: "smooth", block: "start" });
  }, [announcementId, announcements, selectedAnnouncement]);

  useEffect(() => {
    if (!filterOpen) return undefined;

    function closeOnOutsideClick(event) {
      if (
        !filterContainerRef.current?.contains(event.target) &&
        !isDatePickerCalendarTarget(event.target)
      ) {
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
            ? {
                ...item,
                title: values.title,
                descriptionHtml: values.descriptionHtml,
              }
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
      setFilters(EMPTY_FILTERS);
      setDraftFilters(EMPTY_FILTERS);
    }
    setDialog({ type: "success", edited: Boolean(editing) });
  }

  function confirmDelete() {
    setItems((list) =>
      list.filter((item) => item.id !== dialog.announcement.id),
    );
    setDialog(null);
  }

  return (
    <div className="announcements-page">
      <div className="announcements-page__heading">
        <div className="announcements-page__title">
          <PageBackButton
            to={dashboardRoute}
            ariaLabel="Back to Dashboard"
          />
          <div>
            <h1>Announcements</h1>
            <p>Stay updated with the latest company news and notices.</p>
          </div>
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
              <svg viewBox="1095 109 48 40" aria-hidden="true">
                <path
                  d="M1131 109H1107C1100.37 109 1095 114.373 1095 121V137C1095 143.627 1100.37 149 1107 149H1131C1137.63 149 1143 143.627 1143 137V121C1143 114.373 1137.63 109 1131 109Z"
                  fill="#EDE9FE"
                  stroke="#E9E3FA"
                />
                <path
                  d="M1133.88 121.327H1104.12C1103.39 121.327 1102.8 121.852 1102.8 122.499C1102.8 123.146 1103.39 123.671 1104.12 123.671H1133.88C1134.61 123.671 1135.2 123.146 1135.2 122.499C1135.2 121.852 1134.61 121.327 1133.88 121.327ZM1127.5 128.828H1110.5C1109.77 128.828 1109.17 129.353 1109.17 130C1109.17 130.647 1109.77 131.172 1110.5 131.172H1127.5C1128.23 131.172 1128.83 130.647 1128.83 130C1128.83 129.353 1128.23 128.828 1127.5 128.828ZM1122.19 136.328H1115.76C1115.02 136.328 1114.43 136.853 1114.43 137.5C1114.43 138.147 1115.02 138.672 1115.76 138.672H1122.19C1122.92 138.672 1123.52 138.147 1123.52 137.5C1123.52 136.853 1122.92 136.328 1122.19 136.328Z"
                  fill="#7C3AED"
                />
              </svg>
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
              highlighted={announcement.id === announcementId}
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
          onCancel={() =>
            setDialog({
              type: "form",
              editing: dialog.editing,
              values: dialog.values,
            })
          }
        />
      )}
      {dialog?.type === "success" && (
        <SuccessModal
          title={
            dialog.edited ? "Announcement Updated" : "Announcement Published"
          }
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
