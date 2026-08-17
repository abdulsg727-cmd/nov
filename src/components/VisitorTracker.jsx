import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { base44 } from "@/api/base44Client";

const VisitorEntity = base44.entities.Visitor;
const HEARTBEAT_MS = 20000;
const ONLINE_THRESHOLD_MS = 45000;

function getSessionId() {
  let id = localStorage.getItem("novo_session_id");
  if (!id) {
    id = "v_" + Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
    localStorage.setItem("novo_session_id", id);
  }
  return id;
}

export default function VisitorTracker() {
  const location = useLocation();
  const sessionId = useRef(getSessionId());
  const recordId = useRef(null);
  const currentPath = useRef(location.pathname + location.search);

  const upsert = async (page) => {
    const now = new Date().toISOString();
    const ua = navigator.userAgent;
    const fields = { current_page: page, is_online: true, last_active: now, user_agent: ua };
    try {
      if (recordId.current) {
        try {
          await VisitorEntity.update(recordId.current, fields);
          return;
        } catch (e) {
          // record may have been deleted (e.g. via Delete All) — reset and re-create
          recordId.current = null;
        }
      }
      const existing = await VisitorEntity.filter({ session_id: sessionId.current });
      if (existing.length > 0) {
        recordId.current = existing[0].id;
        await VisitorEntity.update(recordId.current, fields);
      } else {
        const rec = await VisitorEntity.create({
          session_id: sessionId.current,
          ...fields,
          first_seen: now,
        });
        recordId.current = rec.id;
      }
    } catch (e) {
      // silent — tracking must never break the app
    }
  };

  useEffect(() => {
    currentPath.current = location.pathname + location.search;
    upsert(currentPath.current);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const heartbeat = setInterval(() => {
      upsert(currentPath.current);
    }, HEARTBEAT_MS);

    const markOffline = async () => {
      if (!recordId.current) return;
      try {
        await VisitorEntity.update(recordId.current, {
          is_online: false,
          last_active: new Date().toISOString(),
        });
      } catch (e) {
        recordId.current = null;
      }
    };

    const onVisibilityHidden = () => {
      if (document.visibilityState === "hidden") markOffline();
      else upsert(currentPath.current);
    };

    window.addEventListener("beforeunload", markOffline);
    document.addEventListener("visibilitychange", onVisibilityHidden);
    return () => {
      clearInterval(heartbeat);
      window.removeEventListener("beforeunload", markOffline);
      document.removeEventListener("visibilitychange", onVisibilityHidden);
      markOffline();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}

export { ONLINE_THRESHOLD_MS };