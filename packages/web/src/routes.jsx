import { lazy, Suspense, useEffect } from 'react';
import {
  Navigate,
  Routes as ReactRouterRoutes,
  Route,
  useNavigate,
} from 'react-router-dom';

import * as URLS from 'config/urls';
import AcceptInvitation from 'pages/AcceptInvitation';
import adminSettingsRoutes from './adminSettingsRoutes';
import ForgotPassword from 'pages/ForgotPassword/index.ee';
import Installation from 'pages/Installation';
import Login from 'pages/Login';
import LoginCallback from 'pages/LoginCallback';
import NoResultFound from 'components/NotFound';
import PublicLayout from 'components/PublicLayout';
import ResetPassword from 'pages/ResetPassword/index.ee';
import settingsRoutes from './settingsRoutes';
import useAuthentication from 'hooks/useAuthentication';
import useAutomatischConfig from 'hooks/useAutomatischConfig';
import useAutomatischInfo from 'hooks/useAutomatischInfo';

// Authenticated surfaces are code-split so the public entry routes ship
// without the flow editor, admin pages, and their heavy dependencies.
const AdminSettingsLayout = lazy(() => import('components/AdminSettingsLayout'));
const Application = lazy(() => import('pages/Application'));
const Applications = lazy(() => import('pages/Applications'));
const CreateForm = lazy(() => import('pages/CreateForm/index.ee'));
const EditForm = lazy(() => import('pages/EditForm/index.ee'));
const EditorRoutes = lazy(() => import('pages/Editor/routes'));
const Execution = lazy(() => import('pages/Execution'));
const Executions = lazy(() => import('pages/Executions'));
const Flows = lazy(() => import('pages/Flows'));
const FormFlow = lazy(() => import('pages/FormFlow/index.ee'));
const Forms = lazy(() => import('pages/Forms/index.ee'));
const Layout = lazy(() => import('components/Layout'));
const Agent = lazy(() => import('pages/Agent/index.ee'));
const Agents = lazy(() => import('pages/Agents/index.ee'));
const McpServer = lazy(() => import('pages/McpServer/index.ee'));
const McpServers = lazy(() => import('pages/McpServers/index.ee'));
const Notifications = lazy(() => import('pages/Notifications'));

function Routes() {
  const navigate = useNavigate();
  const { data: automatischInfo, isSuccess } = useAutomatischInfo();
  const { isAuthenticated } = useAuthentication();
  const { data: configData } = useAutomatischConfig();

  const config = configData?.data;

  const installed = isSuccess
    ? automatischInfo.data.installationCompleted
    : true;

  const isEnterprise = isSuccess ? automatischInfo.data.isEnterprise : false;
  const isCloud = isSuccess ? automatischInfo.data.isCloud : false;

  useEffect(() => {
    if (!installed) {
      navigate(URLS.INSTALLATION, { replace: true });
    }
  }, []);

  return (
    <Suspense fallback={null}>
      <ReactRouterRoutes>
      <Route
        path={URLS.EXECUTIONS}
        element={
          <Layout>
            <Executions />
          </Layout>
        }
      />

      <Route
        path={URLS.EXECUTION_PATTERN}
        element={
          <Layout>
            <Execution />
          </Layout>
        }
      />

      <Route
        path={`${URLS.FLOWS}/*`}
        element={
          <Layout>
            <Flows />
          </Layout>
        }
      />

      {isEnterprise && (
        <Route
          path={`${URLS.FORMS}/*`}
          element={
            <Layout>
              <Forms />
            </Layout>
          }
        />
      )}

      {isEnterprise && (
        <Route
          path={URLS.CREATE_FORM}
          element={
            <Layout>
              <CreateForm />
            </Layout>
          }
        />
      )}

      {isEnterprise && (
        <Route
          path={URLS.FORM_PATTERN}
          element={
            <Layout>
              <EditForm />
            </Layout>
          }
        />
      )}

      {isEnterprise && !isCloud && (
        <Route
          path={`${URLS.AGENTS}/*`}
          element={
            <Layout>
              <Agents />
            </Layout>
          }
        />
      )}

      {isEnterprise && !isCloud && (
        <Route
          path={`${URLS.AGENT_PATTERN}/*`}
          element={
            <Layout>
              <Agent />
            </Layout>
          }
        />
      )}

      {isEnterprise && (
        <Route
          path={`${URLS.MCP_SERVERS}/*`}
          element={
            <Layout>
              <McpServers />
            </Layout>
          }
        />
      )}

      {isEnterprise && (
        <Route
          path={`${URLS.MCP_SERVER_PATTERN}/*`}
          element={
            <Layout>
              <McpServer />
            </Layout>
          }
        />
      )}

      <Route
        path={`${URLS.APPS}/*`}
        element={
          <Layout>
            <Applications />
          </Layout>
        }
      />

      <Route
        path={`${URLS.APP_PATTERN}/*`}
        element={
          <Layout>
            <Application />
          </Layout>
        }
      />

      <Route path={`${URLS.EDITOR}/*`} element={<EditorRoutes />} />

      <Route
        path={URLS.LOGIN}
        element={
          <PublicLayout>
            <Login />
          </PublicLayout>
        }
      />

      <Route path={URLS.LOGIN_CALLBACK} element={<LoginCallback />} />

      <Route
        path={URLS.ACCEPT_INVITATON}
        element={
          <PublicLayout>
            <AcceptInvitation />
          </PublicLayout>
        }
      />

      <Route
        path={URLS.FORGOT_PASSWORD}
        element={
          <PublicLayout>
            <ForgotPassword />
          </PublicLayout>
        }
      />

      <Route
        path={URLS.RESET_PASSWORD}
        element={
          <PublicLayout>
            <ResetPassword />
          </PublicLayout>
        }
      />

      {!installed && (
        <Route
          path={URLS.INSTALLATION}
          element={
            <PublicLayout>
              <Installation />
            </PublicLayout>
          }
        />
      )}

      {!config?.disableNotificationsPage && (
        <Route
          path={URLS.UPDATES}
          element={
            <Layout>
              <Notifications />
            </Layout>
          }
        />
      )}

      <Route
        path="/"
        element={
          <Navigate to={isAuthenticated ? URLS.FLOWS : URLS.LOGIN} replace />
        }
      />

      <Route path={URLS.SETTINGS}>{settingsRoutes}</Route>

      <Route path={URLS.PUBLIC_FORM_PATTERN} element={<FormFlow />} />

      <Route path={URLS.ADMIN_SETTINGS} element={<AdminSettingsLayout />}>
        {adminSettingsRoutes}
      </Route>

      <Route path="*" element={<NoResultFound />} />
      </ReactRouterRoutes>
    </Suspense>
  );
}

export default <Routes />;
