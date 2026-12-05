"use client";

import { Mic01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { MemberAvatar } from "@/features/team/components/member-avatar";
import type { Member } from "@/features/team/types";
import { cn } from "@/lib/utils";

type Activity = "typing" | "recording";

const MAX_AVATARS = 3;
const LINGER_MS = 1_500;
const EASE_OUT = [0.23, 1, 0.32, 1] as const;

const ENTER = { duration: 0.2, ease: EASE_OUT };
const EXIT = { duration: 0.15, ease: EASE_OUT };

const VERBS: Record<Activity, { one: string; many: string }> = {
  typing: { one: "écrit…", many: "écrivent…" },
  recording: { one: "enregistre un audio…", many: "enregistrent un audio…" },
};

function firstName(member: Member) {
  return member.name.split(" ")[0] ?? member.name;
}

function activityLabel(activity: Activity, members: Member[]) {
  const names = members.map(firstName);
  const { one, many } = VERBS[activity];
  if (names.length === 1) return `${names[0]} ${one}`;
  if (names.length === 2) return `${names[0]} et ${names[1]} ${many}`;
  const others = names.length - 2;
  return `${names[0]}, ${names[1]} et ${others} autre${others > 1 ? "s" : ""} ${many}`;
}

function forgetTimer(
  timers: Map<string, ReturnType<typeof setTimeout>>,
  id: string,
) {
  clearTimeout(timers.get(id));
  timers.delete(id);
}

function useLingering(members: Member[], lastMessageKey: string) {
  const [shown, setShown] = useState<Member[]>(members);
  const [instantExit, setInstantExit] = useState(false);
  const shownRef = useRef(members);
  const timers = useRef(new Map<string, ReturnType<typeof setTimeout>>());
  const key = members.map((m) => m.id).join(",");
  const latest = useEffectEvent(() => members);

  const commit = useEffectEvent((next: Member[]) => {
    shownRef.current = next;
    setShown(next);
  });

  useEffect(() => {
    const live = new Set(key ? key.split(",") : []);
    for (const id of live) forgetTimer(timers.current, id);
    if (live.size > 0) setInstantExit(false);
    const lingering = shownRef.current.filter((m) => !live.has(m.id));
    for (const member of lingering) {
      if (timers.current.has(member.id)) continue;
      timers.current.set(
        member.id,
        setTimeout(() => {
          timers.current.delete(member.id);
          commit(shownRef.current.filter((m) => m.id !== member.id));
        }, LINGER_MS),
      );
    }
    commit([...latest(), ...lingering]);
  }, [key]);

  useEffect(() => {
    const authorId = lastMessageKey.split(":")[1];
    if (!authorId) return;
    setInstantExit(true);
    forgetTimer(timers.current, authorId);
    if (shownRef.current.some((m) => m.id === authorId)) {
      commit(shownRef.current.filter((m) => m.id !== authorId));
    }
  }, [lastMessageKey]);

  useEffect(() => {
    const pending = timers.current;
    return () => {
      for (const timer of pending.values()) clearTimeout(timer);
      pending.clear();
    };
  }, []);

  return { shown, instantExit };
}

function Dots() {
  return (
    <span className="flex h-3 items-center gap-[3px] px-0.5" aria-hidden="true">
      {[0, 150, 300].map((delay) => (
        <span
          key={delay}
          style={{ animationDelay: `${delay}ms` }}
          className="size-1.5 animate-typing-dot rounded-full bg-muted-foreground/70 will-change-transform motion-reduce:animate-typing-dot-fade"
        />
      ))}
    </span>
  );
}

function Recording() {
  return (
    <span className="flex h-3 items-center gap-1.5" aria-hidden="true">
      <HugeiconsIcon
        icon={Mic01Icon}
        strokeWidth={2}
        className="size-3.5 animate-recording-mic text-system-red motion-reduce:animate-none"
      />
      <span className="flex h-3 items-center gap-[2px]">
        {[0, 120, 240, 360].map((delay) => (
          <span
            key={delay}
            style={{ animationDelay: `${delay}ms` }}
            className="h-3 w-[3px] origin-center animate-recording-bar rounded-full bg-muted-foreground/70 will-change-transform motion-reduce:animate-typing-dot-fade"
          />
        ))}
      </span>
    </span>
  );
}

function Bubble({
  activity,
  withTail,
}: {
  activity: Activity;
  withTail: boolean;
}) {
  return (
    <div
      className={cn(
        "relative w-fit rounded-2xl bg-card px-2.5 py-2 shadow-[0_1px_0.5px_rgb(0_0_0/0.13)]",
        withTail && "rounded-tl-none",
      )}
    >
      {withTail && (
        <svg
          aria-hidden="true"
          viewBox="0 0 8 13"
          className="absolute top-0 -left-2 h-[13px] w-2 -scale-x-100 text-card"
        >
          <path fill="currentColor" d="M0 0h8L1.5 9.5C1 10.2 0 9.9 0 9V0z" />
        </svg>
      )}
      {activity === "recording" ? <Recording /> : <Dots />}
    </div>
  );
}

function ActivityRow({
  activity,
  members,
  group,
  lastMessageKey,
}: {
  activity: Activity;
  members: Member[];
  group: boolean;
  lastMessageKey: string;
}) {
  const { shown, instantExit } = useLingering(members, lastMessageKey);
  const exit = instantExit ? { duration: 0 } : EXIT;
  const reduce = useReducedMotion();
  const hidden = reduce
    ? { opacity: 0 }
    : { opacity: 0, transform: "translateY(6px) scale(0.96)" };
  const visible = reduce
    ? { opacity: 1 }
    : { opacity: 1, transform: "translateY(0px) scale(1)" };

  const rows = group ? shown.slice(0, MAX_AVATARS) : shown.slice(0, 1);

  return (
    <AnimatePresence initial={false}>
      {rows.map((member) => (
        <motion.div
          key={`${activity}:${member.id}`}
          role="status"
          aria-label={activityLabel(activity, [member])}
          layout={group && !reduce ? "position" : false}
          initial={hidden}
          animate={{ ...visible, transition: ENTER }}
          exit={{ ...hidden, transition: exit }}
          style={{ transformOrigin: "top left" }}
          className="flex items-start gap-2 pt-2"
        >
          {group && <MemberAvatar member={member} size="sm" />}
          <Bubble activity={activity} withTail />
        </motion.div>
      ))}
    </AnimatePresence>
  );
}

export function ActivityIndicator({
  typers,
  recorders,
  group,
  lastMessageKey,
}: {
  typers: Member[];
  recorders: Member[];
  group: boolean;
  lastMessageKey: string;
}) {
  const recordingIds = new Set(recorders.map((m) => m.id));
  return (
    <>
      <ActivityRow
        activity="typing"
        members={typers.filter((m) => !recordingIds.has(m.id))}
        group={group}
        lastMessageKey={lastMessageKey}
      />
      <ActivityRow
        activity="recording"
        members={recorders}
        group={group}
        lastMessageKey={lastMessageKey}
      />
    </>
  );
}
