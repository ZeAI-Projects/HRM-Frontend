import { useNavigate } from "react-router-dom";
import { CalendarIcon, ClockIcon } from "@/assets/icons";
import {
  FeedbackChatIcon,
  HomeOutlineIcon,
} from "@/features/teamLead/components/TeamLeadIcons";
import type { TeamUpdateItem } from "@/features/teamLead/types/teamLead.types";

interface TeamUpdatesCardProps {
  updates: TeamUpdateItem[];
}

function UpdateIcon({ icon }: { icon: TeamUpdateItem["icon"] }) {
  if (icon === "calendar") return <CalendarIcon />;
  if (icon === "clock") return <ClockIcon />;
  if (icon === "home") return <HomeOutlineIcon />;
  return <FeedbackChatIcon />;
}

export function TeamUpdatesCard({ updates }: TeamUpdatesCardProps) {
  const navigate = useNavigate();

  return (
    <article className="panel-card card tl-updates-card">
      <div className="panel-head tl-updates-card__head">
        <h3>Team Updates</h3>
      </div>

      <div className="tl-updates-list">
        {updates.map((item) => (
          <button
            key={item.id}
            type="button"
            className="tl-update-row"
            onClick={() => navigate(item.route)}
          >
            <span className="tl-update-row__icon" aria-hidden="true">
              <UpdateIcon icon={item.icon} />
            </span>
            <span className="tl-update-row__text">
              <strong>{item.title}</strong>
              <span>{item.description}</span>
            </span>
            <span className="tl-update-row__badge">{item.count}</span>
          </button>
        ))}
      </div>
    </article>
  );
}
