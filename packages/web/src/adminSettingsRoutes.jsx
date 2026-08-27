import { lazy } from 'react';
import { Navigate, Route } from 'react-router-dom';

import EnterpriseAdminGuard from 'components/EnterpriseAdminGuard/index.ee';
import AdminGuard from 'components/AdminGuard';
import * as URLS from 'config/urls';

const AdminApiTokensPage = lazy(() => import('pages/AdminApiTokens/index.ee'));
const AdminApplication = lazy(() => import('pages/AdminApplication/index.ee'));
const AdminApplications = lazy(() =>
  import('pages/AdminApplications/index.ee'),
);
const AdminCreateTemplate = lazy(() =>
  import('pages/AdminCreateTemplate/index.ee'),
);
const AdminTemplates = lazy(() => import('pages/AdminTemplates/index.ee'));
const AdminUpdateTemplate = lazy(() =>
  import('pages/AdminUpdateTemplate/index.ee'),
);
const AiConfig = lazy(() => import('pages/AiConfig/index.ee'));
const Authentication = lazy(() => import('pages/Authentication/index.ee'));
const CreateRole = lazy(() => import('pages/CreateRole/index.ee'));
const CreateUser = lazy(() => import('pages/CreateUser'));
const EditRole = lazy(() => import('pages/EditRole/index.ee'));
const EditUser = lazy(() => import('pages/EditUser'));
const Roles = lazy(() => import('pages/Roles/index.ee'));
const UserInterface = lazy(() => import('pages/UserInterface/index.ee'));
const Users = lazy(() => import('pages/Users'));

// TODO: consider introducing redirections to `/` as fallback
export default (
  <>
    <Route
      path={URLS.USERS}
      element={
        <AdminGuard>
          <Users />
        </AdminGuard>
      }
    />

    <Route
      path={URLS.CREATE_USER}
      element={
        <AdminGuard>
          <CreateUser />
        </AdminGuard>
      }
    />

    <Route
      path={URLS.USER_PATTERN}
      element={
        <AdminGuard>
          <EditUser />
        </AdminGuard>
      }
    />

    <Route
      path={URLS.ROLES}
      element={
        <EnterpriseAdminGuard>
          <Roles />
        </EnterpriseAdminGuard>
      }
    />

    <Route
      path={URLS.CREATE_ROLE}
      element={
        <EnterpriseAdminGuard>
          <CreateRole />
        </EnterpriseAdminGuard>
      }
    />

    <Route
      path={URLS.ROLE_PATTERN}
      element={
        <EnterpriseAdminGuard>
          <EditRole />
        </EnterpriseAdminGuard>
      }
    />

    <Route
      path={URLS.USER_INTERFACE}
      element={
        <EnterpriseAdminGuard>
          <UserInterface />
        </EnterpriseAdminGuard>
      }
    />

    <Route
      path={URLS.AUTHENTICATION}
      element={
        <EnterpriseAdminGuard>
          <Authentication />
        </EnterpriseAdminGuard>
      }
    />

    <Route
      path={URLS.ADMIN_APPS}
      element={
        <EnterpriseAdminGuard>
          <AdminApplications />
        </EnterpriseAdminGuard>
      }
    />

    <Route
      path={URLS.AI_CONFIG}
      element={
        <EnterpriseAdminGuard>
          <AiConfig />
        </EnterpriseAdminGuard>
      }
    />

    <Route
      path={`${URLS.ADMIN_APP_PATTERN}/*`}
      element={
        <EnterpriseAdminGuard>
          <AdminApplication />
        </EnterpriseAdminGuard>
      }
    />

    <Route
      path={`${URLS.ADMIN_TEMPLATES}/*`}
      element={
        <EnterpriseAdminGuard>
          <AdminTemplates />
        </EnterpriseAdminGuard>
      }
    />

    <Route
      path={`${URLS.ADMIN_CREATE_TEMPLATE_PATTERN}/*`}
      element={
        <EnterpriseAdminGuard>
          <AdminCreateTemplate />
        </EnterpriseAdminGuard>
      }
    />

    <Route
      path={`${URLS.ADMIN_UPDATE_TEMPLATE_PATTERN}/*`}
      element={
        <EnterpriseAdminGuard>
          <AdminUpdateTemplate />
        </EnterpriseAdminGuard>
      }
    />

    <Route
      path={`${URLS.ADMIN_API_TOKENS}/*`}
      element={
        <EnterpriseAdminGuard>
          <AdminApiTokensPage />
        </EnterpriseAdminGuard>
      }
    />

    <Route
      path={URLS.ADMIN_SETTINGS}
      element={<Navigate to={URLS.USERS} replace />}
    />
  </>
);
