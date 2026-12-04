import { authEndpoints } from "@/core/api/endpoints/auth.endpoints";
import { categoriesEndpoints } from "@/core/api/endpoints/categories.endpoints";
import { chatEndpoints } from "@/core/api/endpoints/chat.endpoints";
import { eventsEndpoints } from "@/core/api/endpoints/events.endpoints";
import { integrationsEndpoints } from "@/core/api/endpoints/integrations.endpoints";
import { invitationsEndpoints } from "@/core/api/endpoints/invitations.endpoints";
import { mailEndpoints } from "@/core/api/endpoints/mail.endpoints";
import { notificationsEndpoints } from "@/core/api/endpoints/notifications.endpoints";
import { statsEndpoints } from "@/core/api/endpoints/stats.endpoints";
import { taskColumnsEndpoints } from "@/core/api/endpoints/task-columns.endpoints";
import { tasksEndpoints } from "@/core/api/endpoints/tasks.endpoints";
import { timezonesEndpoints } from "@/core/api/endpoints/timezones.endpoints";
import { usersEndpoints } from "@/core/api/endpoints/users.endpoints";
import { workspacesEndpoints } from "@/core/api/endpoints/workspaces.endpoints";

export const endpoints = {
  auth: authEndpoints,
  categories: categoriesEndpoints,
  chat: chatEndpoints,
  notifications: notificationsEndpoints,
  events: eventsEndpoints,
  integrations: integrationsEndpoints,
  mail: mailEndpoints,
  invitations: invitationsEndpoints,
  users: usersEndpoints,
  timezones: timezonesEndpoints,
  taskColumns: taskColumnsEndpoints,
  tasks: tasksEndpoints,
  stats: statsEndpoints,
  workspaces: workspacesEndpoints,
};
